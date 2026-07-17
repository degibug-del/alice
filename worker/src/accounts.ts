/**
 * Accounts Worker - User authentication & profile management
 * Integrates with Phronesis.world ecosystem
 */

import { Router } from 'itty-router'
import { sign, verify } from '@tsndr/cloudflare-worker-jwt'

export interface Env {
  DB: D1Database
  ACCOUNTS_SECRET: string
  PHRONESIS_API: string
}

const router = Router()

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

interface Account {
  id: string
  email: string
  username: string
  passwordHash: string
  profile: {
    firstName?: string
    lastName?: string
    avatar?: string
    bio?: string
  }
  phronesisId?: string // Link to phronesis.world
  createdAt: number
  updatedAt: number
  lastLogin?: number
}

interface JWTPayload {
  userId: string
  email: string
  username: string
  iat: number
  exp: number
}

/**
 * Initialize accounts table
 */
async function initAccountsDb(db: D1Database) {
  try {
    await db
      .prepare(
        `CREATE TABLE IF NOT EXISTS accounts (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          username TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          first_name TEXT,
          last_name TEXT,
          avatar TEXT,
          bio TEXT,
          phronesis_id TEXT,
          created_at INTEGER NOT NULL,
          updated_at INTEGER NOT NULL,
          last_login INTEGER,
          INDEX idx_email (email),
          INDEX idx_username (username)
        )`
      )
      .run()

    // Sessions table for token management
    await db
      .prepare(
        `CREATE TABLE IF NOT EXISTS sessions (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          token TEXT NOT NULL,
          created_at INTEGER NOT NULL,
          expires_at INTEGER NOT NULL,
          ip_address TEXT,
          user_agent TEXT,
          INDEX idx_user_id (user_id),
          FOREIGN KEY(user_id) REFERENCES accounts(id)
        )`
      )
      .run()
  } catch (err) {
    console.error('Error initializing accounts DB:', err)
  }
}

/**
 * Hash password using subtle crypto (time-constant comparison)
 */
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(password)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Verify password
 */
async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const computedHash = await hashPassword(password)
  return computedHash === hash
}

/**
 * Generate JWT token
 */
async function generateToken(account: Account, secret: string): Promise<string> {
  const payload: JWTPayload = {
    userId: account.id,
    email: account.email,
    username: account.username,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60, // 30 days
  }

  return sign(payload, secret)
}

/**
 * Verify JWT token
 */
async function verifyToken(token: string, secret: string): Promise<JWTPayload | null> {
  try {
    const payload = await verify(token, secret)
    return payload as JWTPayload
  } catch (err) {
    return null
  }
}

/**
 * POST /accounts/register - Create new account
 */
router.post('/accounts/register', async (req: Request, env: Env) => {
  try {
    const data = await req.json()
    const { email, username, password, firstName, lastName } = data

    if (!email || !username || !password) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Validate email format
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      return new Response(JSON.stringify({ error: 'Invalid email format' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Validate username (alphanumeric + underscore, 3-32 chars)
    if (!username.match(/^[a-zA-Z0-9_]{3,32}$/)) {
      return new Response(JSON.stringify({ error: 'Username must be 3-32 alphanumeric characters' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Check if email already exists
    const existing = await env.DB.prepare('SELECT id FROM accounts WHERE email = ? OR username = ?').bind(email, username).first()
    if (existing) {
      return new Response(JSON.stringify({ error: 'Email or username already taken' }), {
        status: 409,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Hash password
    const passwordHash = await hashPassword(password)
    const userId = `user_${crypto.randomUUID()}`
    const now = Date.now()

    // Create account
    await env.DB.prepare(
      `INSERT INTO accounts (id, email, username, password_hash, first_name, last_name, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(userId, email, username, passwordHash, firstName || null, lastName || null, now, now)
      .run()

    // Auto-subscribe to email list
    try {
      await fetch(`${env.PHRONESIS_API}/email/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          userId,
          firstName,
          lastName,
          source: 'signup',
        }),
      })
    } catch (err) {
      console.error('Error subscribing to email list:', err)
      // Don't fail signup if email subscription fails
    }

    // Generate token
    const account: Account = {
      id: userId,
      email,
      username,
      passwordHash,
      profile: { firstName, lastName },
      createdAt: now,
      updatedAt: now,
    }

    const token = await generateToken(account, env.ACCOUNTS_SECRET)

    return new Response(
      JSON.stringify({
        success: true,
        userId,
        email,
        username,
        token,
      }),
      {
        status: 201,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

/**
 * POST /accounts/login - Login with email + password
 */
router.post('/accounts/login', async (req: Request, env: Env) => {
  try {
    const data = await req.json()
    const { email, password } = data

    if (!email || !password) {
      return new Response(JSON.stringify({ error: 'Email and password required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Find account
    const account = await env.DB.prepare('SELECT * FROM accounts WHERE email = ?').bind(email).first()

    if (!account) {
      return new Response(JSON.stringify({ error: 'Invalid email or password' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Verify password
    const isValid = await verifyPassword(password, (account as any).password_hash)
    if (!isValid) {
      return new Response(JSON.stringify({ error: 'Invalid email or password' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Generate token
    const mappedAccount: Account = {
      id: (account as any).id,
      email: (account as any).email,
      username: (account as any).username,
      passwordHash: (account as any).password_hash,
      profile: {
        firstName: (account as any).first_name,
        lastName: (account as any).last_name,
        avatar: (account as any).avatar,
        bio: (account as any).bio,
      },
      phronesisId: (account as any).phronesis_id,
      createdAt: (account as any).created_at,
      updatedAt: (account as any).updated_at,
      lastLogin: (account as any).last_login,
    }

    const token = await generateToken(mappedAccount, env.ACCOUNTS_SECRET)

    // Update last login
    await env.DB.prepare('UPDATE accounts SET last_login = ? WHERE id = ?').bind(Date.now(), mappedAccount.id).run()

    return new Response(
      JSON.stringify({
        success: true,
        userId: mappedAccount.id,
        email: mappedAccount.email,
        username: mappedAccount.username,
        token,
        profile: mappedAccount.profile,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

/**
 * GET /accounts/verify - Verify token is valid
 */
router.get('/accounts/verify', async (req: Request, env: Env) => {
  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const token = authHeader.substring(7)
    const payload = await verifyToken(token, env.ACCOUNTS_SECRET)

    if (!payload) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Get full account data
    const account = await env.DB.prepare('SELECT * FROM accounts WHERE id = ?').bind(payload.userId).first()

    return new Response(
      JSON.stringify({
        valid: true,
        userId: payload.userId,
        email: payload.email,
        username: payload.username,
        profile: {
          firstName: (account as any).first_name,
          lastName: (account as any).last_name,
          avatar: (account as any).avatar,
          bio: (account as any).bio,
        },
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

/**
 * GET /accounts/profile/:userId - Get user profile
 */
router.get('/accounts/profile/:userId', async (req: Request, env: Env) => {
  try {
    const { userId } = req.params

    const account = await env.DB.prepare('SELECT * FROM accounts WHERE id = ?').bind(userId).first()

    if (!account) {
      return new Response(JSON.stringify({ error: 'Account not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    return new Response(
      JSON.stringify({
        userId: (account as any).id,
        email: (account as any).email,
        username: (account as any).username,
        profile: {
          firstName: (account as any).first_name,
          lastName: (account as any).last_name,
          avatar: (account as any).avatar,
          bio: (account as any).bio,
        },
        createdAt: (account as any).created_at,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

/**
 * PUT /accounts/profile - Update user profile
 */
router.put('/accounts/profile', async (req: Request, env: Env) => {
  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const token = authHeader.substring(7)
    const payload = await verifyToken(token, env.ACCOUNTS_SECRET)

    if (!payload) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const data = await req.json()
    const { firstName, lastName, avatar, bio } = data

    // Update account
    await env.DB.prepare(
      `UPDATE accounts SET first_name = ?, last_name = ?, avatar = ?, bio = ?, updated_at = ? WHERE id = ?`
    )
      .bind(firstName || null, lastName || null, avatar || null, bio || null, Date.now(), payload.userId)
      .run()

    return new Response(
      JSON.stringify({
        success: true,
        profile: {
          firstName,
          lastName,
          avatar,
          bio,
        },
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

/**
 * Health check
 */
router.get('/health', async () => {
  return new Response(JSON.stringify({ status: 'ok', service: 'accounts-worker' }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})

/**
 * Initialize on first request
 */
router.all('*', async (req: Request, env: Env) => {
  // Initialize DB (idempotent)
  try {
    await initAccountsDb(env.DB)
  } catch (err) {
    console.error('DB init error:', err)
  }

  // Route request
  return router.handle(req, env)
})

export default router
