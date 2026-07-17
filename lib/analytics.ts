function getUrlParams(): Record<string, string> {
  if (typeof window === 'undefined') return {}

  const params: Record<string, string> = {}
  const searchParams = new URLSearchParams(window.location.search)

  searchParams.forEach((value, key) => {
    params[key] = value
  })

  return params
}

export function trackEvent(eventName: string, data?: Record<string, string | number>) {
  if (typeof window === 'undefined') return

  // Capture URL parameters (for lead tracking)
  const urlParams = getUrlParams()
  const leadSource = urlParams.lead_source || 'organic'
  const entryMode = urlParams.entry_mode || 'unknown'

  // Track via custom analytics endpoint
  const payload = {
    name: eventName,
    props: {
      ...data,
      lead_source: leadSource,
      entry_mode: entryMode,
    },
    url: window.location.href,
  }

  // Send to custom analytics endpoint or service
  fetch('/api/analytics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).catch(() => {
    // Fail silently if analytics endpoint not available
  })
}

export function trackModeView(mode: string) {
  trackEvent('mode_view', { mode })
}

export function trackCtaClick(mode: string, offeringType: string, offeringName: string) {
  trackEvent('cta_click', { mode, offering_type: offeringType, offering_name: offeringName })
}
