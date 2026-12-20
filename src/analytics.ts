/** Served by Vercel itself once Web Analytics is enabled for the project. */
const SCRIPT_URL = '/_vercel/insights/script.js'

/** Counts visitors with Vercel Web Analytics. The game works the same if the script is missing or blocked. */
export function loadAnalytics(): void {
  const script = document.createElement('script')
  script.src = SCRIPT_URL
  script.defer = true
  document.head.append(script)
}
