/**
 * Spectral Grammar Workers
 * Main entry point - routes to database, analytics, and accounts workers
 */

import { Router } from 'itty-router'
import dbWorker from './db'
import analyticsWorker from './analytics'
import accountsWorker from './accounts'
import emailWorker from './email'
import subscriptionsWorker from './subscriptions'
import spectralWorker from './spectral'

export interface Env {
  DB: D1Database
  CACHE: KVNamespace
  ANALYTICS_CACHE: KVNamespace
  ACCOUNTS_SECRET: string
  PHRONESIS_API: string
  RESEND_API_KEY?: string
  STRIPE_SECRET_KEY: string
  STRIPE_WEBHOOK_SECRET: string
}

const router = Router()

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

// CORS preflight
router.options('*', () => {
  return new Response(null, { headers: corsHeaders })
})

/**
 * Health check
 */
router.get('/health', async () => {
  return new Response(JSON.stringify({ status: 'ok', service: 'spectral-workers' }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})

/**
 * API version
 */
router.get('/api/version', async () => {
  return new Response(JSON.stringify({ version: '1.0.0', services: ['db', 'analytics'] }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})

/**
 * Route database requests
 */
router.all('/db/*', async (req: Request, env: Env) => {
  return dbWorker.handle(req, env)
})

/**
 * Route analytics requests
 */
router.all('/analytics/*', async (req: Request, env: Env) => {
  return analyticsWorker.handle(req, env)
})

/**
 * Route accounts requests
 */
router.all('/accounts/*', async (req: Request, env: Env) => {
  return accountsWorker.handle(req, env)
})

/**
 * Route email requests
 */
router.all('/email/*', async (req: Request, env: Env) => {
  return emailWorker.handle(req, env)
})

/**
 * Route subscriptions requests
 */
router.all('/subscriptions/*', async (req: Request, env: Env) => {
  return subscriptionsWorker.handle(req, env)
})

/**
 * Route spectral analysis requests
 */
router.all('/api/spectral/*', async (req: Request, env: Env) => {
  return spectralWorker.handle(req, env)
})

/**
 * 404 fallback
 */
router.all('*', () => {
  return new Response(JSON.stringify({ error: 'Not found' }), {
    status: 404,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})

export default router
