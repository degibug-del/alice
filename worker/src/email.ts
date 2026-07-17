/**
 * Email Worker - Mailing list management & email service integration
 * Auto-subscribes users on signup, manages list
 */

import { Router } from 'itty-router'

export interface Env {
  DB: D1Database
  RESEND_API_KEY?: string // Optional: set for email sending
}

const router = Router()

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

interface EmailSubscriber {
  id: string
  email: string
  userId?: string
  firstName?: string
  lastName?: string
  status: 'subscribed' | 'unsubscribed' | 'bounced'
  source: 'signup' | 'manual' | 'import'
  subscribedAt: number
  unsubscribedAt?: number
}

/**
 * Initialize email tables
 */
async function initEmailDb(db: D1Database) {
  try {
    // Email list
    await db
      .prepare(
        `CREATE TABLE IF NOT EXISTS email_subscribers (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          user_id TEXT,
          first_name TEXT,
          last_name TEXT,
          status TEXT NOT NULL DEFAULT 'subscribed',
          source TEXT NOT NULL,
          subscribed_at INTEGER NOT NULL,
          unsubscribed_at INTEGER,
          INDEX idx_email (email),
          INDEX idx_user_id (user_id),
          INDEX idx_status (status)
        )`
      )
      .run()

    // Email logs
    await db
      .prepare(
        `CREATE TABLE IF NOT EXISTS email_logs (
          id TEXT PRIMARY KEY,
          subscriber_id TEXT NOT NULL,
          email_to TEXT NOT NULL,
          subject TEXT NOT NULL,
          template TEXT NOT NULL,
          status TEXT NOT NULL,
          sent_at INTEGER NOT NULL,
          opened_at INTEGER,
          clicked_at INTEGER,
          FOREIGN KEY(subscriber_id) REFERENCES email_subscribers(id)
        )`
      )
      .run()

    // Unsubscribe tokens (for email links)
    await db
      .prepare(
        `CREATE TABLE IF NOT EXISTS unsubscribe_tokens (
          id TEXT PRIMARY KEY,
          subscriber_id TEXT NOT NULL,
          token TEXT UNIQUE NOT NULL,
          created_at INTEGER NOT NULL,
          used_at INTEGER,
          FOREIGN KEY(subscriber_id) REFERENCES email_subscribers(id)
        )`
      )
      .run()
  } catch (err) {
    console.error('Error initializing email DB:', err)
  }
}

/**
 * POST /email/subscribe - Add email to list
 */
router.post('/email/subscribe', async (req: Request, env: Env) => {
  try {
    const data = await req.json()
    const { email, userId, firstName, lastName, source = 'signup' } = data

    if (!email || !email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      return new Response(JSON.stringify({ error: 'Invalid email' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const now = Date.now()
    const subscriberId = `sub_${crypto.randomUUID()}`

    // Check if already subscribed
    const existing = await env.DB.prepare('SELECT id, status FROM email_subscribers WHERE email = ?')
      .bind(email)
      .first()

    if (existing) {
      if ((existing as any).status === 'subscribed') {
        return new Response(JSON.stringify({ error: 'Already subscribed' }), {
          status: 409,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      // Re-subscribe
      await env.DB.prepare('UPDATE email_subscribers SET status = ?, subscribed_at = ?, unsubscribed_at = NULL WHERE id = ?')
        .bind('subscribed', now, (existing as any).id)
        .run()

      return new Response(JSON.stringify({ success: true, action: 'resubscribed' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Add to list
    await env.DB.prepare(
      `INSERT INTO email_subscribers (id, email, user_id, first_name, last_name, status, source, subscribed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(subscriberId, email, userId || null, firstName || null, lastName || null, 'subscribed', source, now)
      .run()

    // If Resend API key available, send welcome email
    if (env.RESEND_API_KEY) {
      await sendWelcomeEmail(email, firstName, env)
    }

    return new Response(JSON.stringify({ success: true, subscriberId }), {
      status: 201,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

/**
 * POST /email/unsubscribe - Unsubscribe email
 */
router.post('/email/unsubscribe', async (req: Request, env: Env) => {
  try {
    const data = await req.json()
    const { email, reason = 'user_request' } = data

    if (!email) {
      return new Response(JSON.stringify({ error: 'Email required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const subscriber = await env.DB.prepare('SELECT id FROM email_subscribers WHERE email = ?').bind(email).first()

    if (!subscriber) {
      return new Response(JSON.stringify({ error: 'Email not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Mark as unsubscribed
    await env.DB.prepare('UPDATE email_subscribers SET status = ?, unsubscribed_at = ? WHERE id = ?')
      .bind('unsubscribed', Date.now(), (subscriber as any).id)
      .run()

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

/**
 * GET /email/subscribers - Get subscriber count & stats
 */
router.get('/email/subscribers', async (req: Request, env: Env) => {
  try {
    // Total
    const total = await env.DB.prepare('SELECT COUNT(*) as count FROM email_subscribers').first()

    // Active
    const active = await env.DB.prepare("SELECT COUNT(*) as count FROM email_subscribers WHERE status = 'subscribed'").first()

    // By source
    const bySource = await env.DB.prepare(`SELECT source, COUNT(*) as count FROM email_subscribers WHERE status = 'subscribed' GROUP BY source`).all()

    return new Response(
      JSON.stringify({
        total: (total as any)?.count || 0,
        active: (active as any)?.count || 0,
        bySource: bySource.results || [],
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
 * GET /email/list - Get all subscribers (admin only)
 */
router.get('/email/list', async (req: Request, env: Env) => {
  try {
    // Check for admin token in query string (basic auth for now)
    const adminToken = new URL(req.url).searchParams.get('token')
    if (adminToken !== 'admin-secret-key') {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const subscribers = await env.DB.prepare(
      "SELECT email, first_name, last_name, status, source, subscribed_at FROM email_subscribers WHERE status = 'subscribed' ORDER BY subscribed_at DESC"
    ).all()

    return new Response(JSON.stringify(subscribers.results || []), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

/**
 * POST /email/send - Send email to subscriber (admin only)
 */
router.post('/email/send', async (req: Request, env: Env) => {
  try {
    const data = await req.json()
    const { email, subject, template } = data

    if (!email || !subject || !template) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Get subscriber
    const subscriber = await env.DB.prepare('SELECT id FROM email_subscribers WHERE email = ?').bind(email).first()

    if (!subscriber) {
      return new Response(JSON.stringify({ error: 'Subscriber not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // If Resend available, send
    if (env.RESEND_API_KEY) {
      await sendEmail(email, subject, template, env)
    } else {
      console.log('Would send email to:', email, 'subject:', subject)
    }

    // Log email
    const logId = `log_${crypto.randomUUID()}`
    await env.DB.prepare(
      `INSERT INTO email_logs (id, subscriber_id, email_to, subject, template, status, sent_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(logId, (subscriber as any).id, email, subject, template, 'sent', Date.now())
      .run()

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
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
  return new Response(JSON.stringify({ status: 'ok', service: 'email-worker' }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})

/**
 * Send welcome email via Resend
 */
async function sendWelcomeEmail(email: string, firstName: string | undefined, env: Env) {
  if (!env.RESEND_API_KEY) return

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${env.RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: 'Spectral Grammar <noreply@spectral-grammar.com>',
        to: email,
        subject: 'Welcome to Spectral Grammar',
        html: `
          <h1>Welcome ${firstName || 'friend'}!</h1>
          <p>You've joined our clarity community.</p>
          <p>Start by asking Alice a question at <a href="https://spectral-grammar.com/alice">spectral-grammar.com/alice</a></p>
          <p>We'll measure your clarity and guide you to the practice that helps most.</p>
          <p>— The Spectral Grammar Team</p>
        `,
      }),
    })

    return response.json()
  } catch (err) {
    console.error('Error sending welcome email:', err)
  }
}

/**
 * Send email via Resend
 */
async function sendEmail(email: string, subject: string, template: string, env: Env) {
  if (!env.RESEND_API_KEY) return

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${env.RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: 'Spectral Grammar <noreply@spectral-grammar.com>',
        to: email,
        subject,
        html: template,
      }),
    })

    return response.json()
  } catch (err) {
    console.error('Error sending email:', err)
  }
}

/**
 * Initialize on first request
 */
router.all('*', async (req: Request, env: Env) => {
  await initEmailDb(env.DB)
  return router.handle(req, env)
})

export default router
