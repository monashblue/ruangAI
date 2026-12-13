export type ConsentState = 'granted' | 'denied' | null

export function adsAllowed(consent: ConsentState, adsenseEnabled: boolean): boolean {
  return consent === 'granted' && adsenseEnabled === true
}

export function npaFlag(consent: ConsentState, npaMode: boolean): 0 | 1 {
  if (consent === 'granted' && !npaMode) {
    return 0
  }
  return 1
}
