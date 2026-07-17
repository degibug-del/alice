import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, props, url } = body

    // Log analytics event
    const event = {
      timestamp: new Date().toISOString(),
      event: name,
      url,
      lead_source: props.lead_source || 'organic',
      entry_mode: props.entry_mode || 'unknown',
      mode: props.mode || null,
      offering_type: props.offering_type || null,
      offering_name: props.offering_name || null,
    }

    // Log to stdout (visible in Cloudflare logs)
    console.log(JSON.stringify(event))

    // Store event in request metadata for potential future use
    // (Cloudflare Workers can store in KV, D1, or external service)
    // For now, logging is sufficient for analytics

    return NextResponse.json({ ok: true }, { status: 200 })
  } catch (error) {
    console.error('Analytics error:', error)
    return NextResponse.json({ error: 'Failed to log event' }, { status: 500 })
  }
}

// GET endpoint to retrieve analytics summary
export async function GET(request: NextRequest) {
  // Returns sample data structure for dashboard
  // In production, would query from database/KV store

  const sampleEvents = [
    {
      timestamp: new Date().toISOString(),
      event: 'mode_view',
      lead_source: 'marcel-deer',
      entry_mode: 'see',
      mode: 'see',
    },
    {
      timestamp: new Date().toISOString(),
      event: 'mode_view',
      lead_source: 'three-js-jobs',
      entry_mode: 'flow',
      mode: 'flow',
    },
  ]

  return NextResponse.json({
    timestamp: new Date().toISOString(),
    note: 'Events are logged to Cloudflare logs. Query via Cloudflare dashboard.',
    sample_events: sampleEvents,
  })
}
