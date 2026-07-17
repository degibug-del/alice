/**
 * Lead Router — Route asks through the wheel, track conversion
 *
 * Each lead gets:
 * 1. Entry mode (which wheel segment to send them to)
 * 2. Tracked URL (with utm params for analytics)
 * 3. Response template (personalized pitch + link)
 */

export type LeadType = 'build' | 'consult' | 'explore'
export type LeadStatus = 'new' | 'contacted' | 'replied' | 'converted' | 'lost'

export interface Lead {
  id: string
  name: string
  handle?: string
  platform: 'email' | 'x' | 'dm' | 'other'
  problem: string
  type: LeadType
  entry_mode: string // Which wheel mode to send them to
  status: LeadStatus
  created_at: string
  contacted_at?: string
  replied_at?: string
  converted_at?: string
}

// Route leads to specific modes based on their problem type
const MODE_ROUTER: Record<LeadType, string> = {
  build: 'flow',      // Technical builds → Flow (navigation, execution)
  consult: 'transform', // Strategic advice → Transform (change)
  explore: 'see',     // Data/analysis → See (perception)
}

/**
 * Create a tracked URL for a lead
 * Embeds lead_source and entry_mode in query params for analytics
 */
export function createTrackedUrl(leadId: string, entryMode: string): string {
  const baseUrl = 'https://phronesis.world'
  const params = new URLSearchParams({
    lead_source: leadId,
    entry_mode: entryMode,
  })
  return `${baseUrl}/modes/${entryMode}?${params.toString()}`
}

/**
 * Route a lead to the appropriate mode
 */
export function routeLead(problem: string, type: LeadType): string {
  return MODE_ROUTER[type] || 'ground'
}

/**
 * Generate response templates for different lead types
 */
export const RESPONSE_TEMPLATES = {
  build: (name: string, entryMode: string, trackedUrl: string) => ({
    subject: `Building AI into your app — $3,500, 7 days`,
    body: `Hi ${name},

Saw your post. I build one working AI feature into existing apps in 7 days flat. $3,500, no half-measures.

For what you're working on, could be:
- Smart search (understands meaning, not just keywords)
- Automation (watches patterns, surfaces what matters)
- Code assist (understands your codebase, suggests next piece)

Fixed scope. Doesn't ship, full refund.

If it fits, click below to explore what's possible:

${trackedUrl}

What would you want it to do?

—diego
`,
    url: trackedUrl,
  }),

  consult: (name: string, entryMode: string, trackedUrl: string) => ({
    subject: `Re: Strategy question`,
    body: `Hi ${name},

That reads like a coherence problem. The one move that matters is getting clear on the actual constraint.

I consult on problems like this — one session ($1,250) gets you the diagnosis + the one thing worth doing next.

Interested in exploring?

${trackedUrl}

—diego
`,
    url: trackedUrl,
  }),

  explore: (name: string, entryMode: string, trackedUrl: string) => ({
    subject: `Reading your dataset`,
    body: `Hi ${name},

Interested in what your data is trying to say. I can read structure in complex datasets and surface what matters.

Let me take a look (no obligation):

${trackedUrl}

What's the shape of what you're working with?

—diego
`,
    url: trackedUrl,
  }),
}

/**
 * Known hot leads (from now.md)
 */
export const HOT_LEADS: Lead[] = [
  // Leads go here — add as they come in
]

/**
 * Generate personalized response for a lead
 */
export function generateResponse(lead: Lead) {
  const trackedUrl = createTrackedUrl(lead.id, lead.entry_mode)
  const templateFn = RESPONSE_TEMPLATES[lead.type]

  if (!templateFn) {
    throw new Error(`No template for lead type: ${lead.type}`)
  }

  return templateFn(lead.name, lead.entry_mode, trackedUrl)
}

/**
 * Get analytics dashboard data for leads
 * (Simple version — reads from console logs or analytics table)
 */
export interface LeadAnalytics {
  lead_id: string
  contacted: boolean
  contacted_at?: string
  mode_view: boolean
  mode_view_count: number
  cta_clicked: boolean
  cta_clicks: number
  conversions: number
  status: 'pending' | 'viewing' | 'engaged' | 'converted' | 'lost'
}

/**
 * Determine lead status from analytics events
 */
export function getLeadStatus(events: any[]): LeadAnalytics['status'] {
  const hasCtaClick = events.some(e => e.event === 'cta_click')
  const hasModeView = events.some(e => e.event === 'mode_view')

  if (hasCtaClick) return 'engaged'
  if (hasModeView) return 'viewing'
  return 'pending'
}
