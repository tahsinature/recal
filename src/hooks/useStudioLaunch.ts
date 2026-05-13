const LAUNCH_KEY = 'recal:launch'

export type Launch = {
  themeId?: string
}

/** Set on Home → Studio handoff. The studio consumes (and clears) this on mount. */
export function setLaunch(launch: Launch) {
  try {
    sessionStorage.setItem(LAUNCH_KEY, JSON.stringify(launch))
  } catch {
    // ignore
  }
}

export function consumeLaunch(): Launch | null {
  try {
    const raw = sessionStorage.getItem(LAUNCH_KEY)
    if (!raw) return null
    sessionStorage.removeItem(LAUNCH_KEY)
    return JSON.parse(raw) as Launch
  } catch {
    return null
  }
}
