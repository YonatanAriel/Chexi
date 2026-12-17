// Anonymous daily visit count for the owner's private stats (Supabase project "app-stats").
// Sends at most one small record per browser per day: app name, top-level page, the site the visitor
// came from, device type, time zone and whether it is the first visit. No cookies, no IP stored,
// no IDs, no page content. Visitors who ask not to be tracked, and devices opened once with
// ?notrack=1, are never counted. Failures are ignored, so counting can never break the page.
const STATS_URL = 'https://ulpcwikwlqcmfgmxbjts.supabase.co/rest/v1/rpc/track'
// Publishable key: safe in public code. It can only call the insert-only "track" function.
const STATS_KEY = 'sb_publishable_EZ-2jfA1DtOH0vFNvv2QKA_PJNLptFx'
const LAST_KEY = 'app-stats-last-day'
const OFF_KEY = 'app-stats-off'

export function sendDailyVisit(app) {
  try {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') return
    const off = new URLSearchParams(location.search).get('notrack')
    if (off === '1') localStorage.setItem(OFF_KEY, '1')
    else if (off === '0') localStorage.removeItem(OFF_KEY)
    if (localStorage.getItem(OFF_KEY) === '1') return
    if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return
    if (/^(localhost|127\.|192\.168\.)/.test(location.hostname)) return
    const today = new Date().toISOString().slice(0, 10)
    const last = localStorage.getItem(LAST_KEY)
    if (last === today) return
    localStorage.setItem(LAST_KEY, today)

    const seg = (location.pathname.split('/')[1] ?? '').slice(0, 40)
    const path = /\d/.test(seg) ? '/_id' : '/' + seg.replace(/[^A-Za-z0-9._~-]/g, '')
    let referrer = null
    try {
      if (document.referrer) {
        const host = new URL(document.referrer).hostname.toLowerCase()
        if (host && host !== location.hostname) referrer = host.slice(0, 100)
      }
    } catch { /* no referrer */ }
    const ua = navigator.userAgent
    const device = /iPad|Tablet/i.test(ua) ? 'tablet' : /Mobi|Android|iPhone/i.test(ua) ? 'mobile' : 'desktop'
    let region = null
    try { region = Intl.DateTimeFormat().resolvedOptions().timeZone?.slice(0, 40) ?? null } catch { /* none */ }

    void fetch(STATS_URL, {
      method: 'POST',
      keepalive: true,
      headers: { apikey: STATS_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ p_app: app, p_event: 'visit', p_is_new: last === null, p_path: path, p_referrer: referrer, p_device: device, p_region: region }),
    }).catch(() => {})
  } catch { /* counting must never break the page */ }
}
