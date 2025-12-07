const PLAYER_NAME_COOKIE = 'p2p3-poker-player-name';

/**
 * Set a cookie (client-side only)
 */
export function setCookie(name: string, value: string, days: number = 365) {
  if (typeof document === 'undefined') return;
  
  const expires = new Date();
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
  document.cookie = `${name}=${encodeURIComponent(value)};expires=${expires.toUTCString()};path=/`;
}

/**
 * Get a cookie value (client-side only)
 */
export function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  
  const nameEQ = name + '=';
  const ca = document.cookie.split(';');
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) {
      return decodeURIComponent(c.substring(nameEQ.length, c.length));
    }
  }
  return null;
}

/**
 * Delete a cookie (client-side only)
 */
export function deleteCookie(name: string) {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
}

/**
 * Player name specific helpers
 */
export const playerNameCookie = {
  set: (name: string) => setCookie(PLAYER_NAME_COOKIE, name),
  get: (): string | null => getCookie(PLAYER_NAME_COOKIE),
  delete: () => deleteCookie(PLAYER_NAME_COOKIE),
};

