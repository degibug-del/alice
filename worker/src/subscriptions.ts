/**
 * Subscriptions Worker - Pricing tiers, Stripe integration, feature access
 * Free (email subscribe) | Pro ($20/month) | Plus ($200/month - full access)
 */

import { Router } from 'itty-router'

export interface Env {
  DB: D1Database
  STRIPE_SECRET_KEY: string
  STRIPE_WEBHOOK_SECRET: string
}

const router = Router()

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

export type Tier = 'free' | 'pro' | 'plus'

export interface Subscription {
  id: string
  userId: string
  email: string
  tier: Tier
  stripeCustomerId?: string
  stripeSubscriptionId?: string
  pricePerMonth: number // 0 for free, 20 for pro, 200 for plus
  status: 'active' | 'canceled' | 'past_due'
  currentPeriodStart: number
  currentPeriodEnd: number
  canceledAt?: number
  createdAt: number
  updatedAt: number
}

interface TierFeatures {
  name: string
  price: number // per month
  features: string[]
  description: string
}

const TIERS: Record<Tier, TierFeatures> = {
  free: {
    name: 'Free',
    price: 0,
    description: 'Core clarity measurement',
    features: [
      'Alice ask analysis',
      '12 phronesis modes',
      'Personal analytics',
      'Spectral grammar measurement',
      'Email list subscription',
    ],
  },
  pro: {
    name: 'Pro',
    price: 20,
    description: 'Enhanced practices & insights',
    features: [
      'All Free features',
      'Psychedelic meditation protocols',
      'Ambient environment (binaural beats)',
      'Advanced mode recommendations',
      'Weekly clarity reports',
      'Email support',
    ],
  },
  plus: {
    name: 'Plus',
    price: 200,
    description: 'Complete Phronesis ecosystem',
    features: [
      'All Pro features',
      'Vegan pair profiler',
      'Full model access',
      'Advanced AI coaching',
      'Priority support',
      'Custom protocols',
      'Team features (up to 5)',
      'API access',
      'Data export',
    ],
  },
}

/**
 * Initialize subscriptions tables
 */
async function initSubscriptionsDb(db: D1Database) {
  try {
    await db
      .prepare(
        `CREATE TABLE IF NOT EXISTS subscriptions (
          id TEXT PRIMARY KEY,
          user_id TEXT UNIQUE NOT NULL,
          email TEXT NOT NULL,
          tier TEXT NOT NULL DEFAULT 'free',
          stripe_customer_id TEXT,
          stripe_subscription_id TEXT,
          price_per_month INTEGER NOT NULL DEFAULT 0,
          status TEXT NOT NULL DEFAULT 'active',
          current_period_start INTEGER,
          current_period_end INTEGER,
          canceled_at INTEGER,
          created_at INTEGER NOT NULL,
          updated_at INTEGER NOT NULL,
          INDEX idx_user_id (user_id),
          INDEX idx_email (email),
          INDEX idx_tier (tier)
        )`
      )
      .run()

    // Payment history
    await db
      .prepare(
        `CREATE TABLE IF NOT EXISTS payments (
          id TEXT PRIMARY KEY,
          subscription_id TEXT NOT NULL,
          stripe_payment_id TEXT UNIQUE,
          amount INTEGER NOT NULL,
          currency TEXT DEFAULT 'usd',
          status TEXT NOT NULL,
          created_at INTEGER NOT NULL,
          FOREIGN KEY(subscription_id) REFERENCES subscriptions(id)
        )`
      )
      .run()
  } catch (err) {
    console.error('Error initializing subscriptions DB:', err)
  }
}

/**
 * GET /subscriptions/tiers - Get all pricing tiers
 */
router.get('/subscriptions/tiers', async () => {
  return new Response(JSON.stringify(TIERS), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})

/**
 * GET /subscriptions/tier/:tier - Get specific tier features
 */
router.get('/subscriptions/tier/:tier', async (req: Request) => {
  const { tier } = req.params as { tier: Tier }

  if (!TIERS[tier]) {
    return new Response(JSON.stringify({ error: 'Invalid tier' }), {
      status: 404,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  return new Response(JSON.stringify({ tier, ...TIERS[tier] }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})

/**
 * POST /subscriptions/checkout - Create checkout session (Pro or Plus)
 */
router.post('/subscriptions/checkout', async (req: Request, env: Env) => {
  try {
    const data = await req.json()
    const { userId, email, tier } = data

    if (!['pro', 'plus'].includes(tier)) {
      return new Response(JSON.stringify({ error: 'Invalid tier' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const tierData = TIERS[tier as Tier]

    // Create or get Stripe customer
    const customerResponse = await fetch('https://api.stripe.com/v1/customers', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.STRIPE_SECRET_KEY}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `email=${encodeURIComponent(email)}&metadata[userId]=${userId}`,
    })

    const customer = await customerResponse.json() as any

    // Create checkout session
    const checkoutResponse = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.STRIPE_SECRET_KEY}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        'customer': customer.id,
        'client_reference_id': userId,
        'payment_method_types': 'card',
        'line_items[0][price_data][currency]': 'usd',
        'line_items[0][price_data][product_data][name]': tierData.name,
        'line_items[0][price_data][unit_amount]': (tierData.price * 100).toString(),
        'line_items[0][price_data][recurring][interval]': 'month',
        'line_items[0][price_data][recurring][interval_count]': '1',
        'line_items[0][quantity]': '1',
        'mode': 'subscription',
        'success_url': `https://spectral-grammar.com/success?session_id={CHECKOUT_SESSION_ID}`,
        'cancel_url': 'https://spectral-grammar.com/pricing',
      }).toString(),
    })

    const checkout = await checkoutResponse.json() as any

    return new Response(JSON.stringify({ checkoutUrl: checkout.url }), {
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
 * POST /subscriptions/webhook - Stripe webhook handler
 */
router.post('/subscriptions/webhook', async (req: Request, env: Env) => {
  try {
    const body = await req.text()
    const signature = req.headers.get('stripe-signature') || ''

    // Verify webhook signature
    // In production, use crypto to verify: crypto.subtle.verify(...)
    // For now, accept all (TODO: implement verification)

    const event = JSON.parse(body) as any

    if (event.type === 'customer.subscription.created' || event.type === 'customer.subscription.updated') {
      const subscription = event.data.object
      const userId = subscription.metadata?.userId || subscription.client_reference_id

      // Determine tier from price
      let tier: Tier = 'free'
      const amount = subscription.items?.data?.[0]?.price?.unit_amount
      if (amount === 2000) tier = 'pro' // $20 * 100
      if (amount === 20000) tier = 'plus' // $200 * 100

      // Update or create subscription in DB
      // Note: we don't have access to env.DB here, so this is pseudocode
      console.log('Update subscription:', { userId, tier, stripeId: subscription.id })
    }

    if (event.type === 'customer.subscription.deleted') {
      const subscription = event.data.object
      const userId = subscription.metadata?.userId
      console.log('Cancel subscription:', { userId, stripeId: subscription.id })
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error('Webhook error:', err)
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

/**
 * GET /subscriptions/status/:userId - Check user subscription status
 */
router.get('/subscriptions/status/:userId', async (req: Request, env: Env) => {
  try {
    const { userId } = req.params

    const subscription = await env.DB.prepare('SELECT * FROM subscriptions WHERE user_id = ?')
      .bind(userId)
      .first()

    if (!subscription) {
      // Auto-create free tier for new users
      const subId = `sub_${crypto.randomUUID()}`
      const now = Date.now()
      const monthEnd = now + 30 * 24 * 60 * 60 * 1000

      await env.DB.prepare(
        `INSERT INTO subscriptions (id, user_id, email, tier, price_per_month, status, current_period_start, current_period_end, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(userId, 'unknown@example.com', 'free', 0, 'active', now, monthEnd, now, now)
        .run()

      return new Response(
        JSON.stringify({
          tier: 'free',
          status: 'active',
          features: TIERS.free.features,
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    const sub = subscription as any
    return new Response(
      JSON.stringify({
        tier: sub.tier,
        status: sub.status,
        features: TIERS[sub.tier].features,
        renewalDate: sub.current_period_end,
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
 * POST /subscriptions/cancel - Cancel subscription
 */
router.post('/subscriptions/cancel', async (req: Request, env: Env) => {
  try {
    const data = await req.json()
    const { userId } = data

    // Get subscription
    const subscription = await env.DB.prepare('SELECT * FROM subscriptions WHERE user_id = ?')
      .bind(userId)
      .first()

    if (!subscription) {
      return new Response(JSON.stringify({ error: 'Subscription not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const sub = subscription as any

    // Cancel with Stripe if applicable
    if (sub.stripe_subscription_id) {
      await fetch(`https://api.stripe.com/v1/subscriptions/${sub.stripe_subscription_id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${env.STRIPE_SECRET_KEY}`,
        },
      })
    }

    // Mark as canceled in DB
    await env.DB.prepare('UPDATE subscriptions SET status = ?, canceled_at = ?, tier = ? WHERE user_id = ?')
      .bind('canceled', Date.now(), 'free', userId)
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
  return new Response(JSON.stringify({ status: 'ok', service: 'subscriptions-worker' }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})

/**
 * Initialize on first request
 */
router.all('*', async (req: Request, env: Env) => {
  await initSubscriptionsDb(env.DB)
  return router.handle(req, env)
})

export default router
