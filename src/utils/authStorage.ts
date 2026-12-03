const REMEMBER_STORAGE_KEY = 'karobardesk_admin_remember_v1';
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export interface RememberedAdmin {
  email: string;
  expiresAt: number;
}

export interface AuthSession {
  userId?: string;
  email: string;
  signedInAt: string;
  remembered: boolean;
  fullName?: string;
  companyName?: string;
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function loadRememberedEmail(): string | null {
  try {
    const raw = window.localStorage.getItem(REMEMBER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<RememberedAdmin>;
    if (
      typeof parsed.email !== 'string' ||
      typeof parsed.expiresAt !== 'number' ||
      Date.now() > parsed.expiresAt
    ) {
      window.localStorage.removeItem(REMEMBER_STORAGE_KEY);
      return null;
    }
    return parsed.email;
  } catch {
    return null;
  }
}

export function saveRememberedEmail(email: string): void {
  try {
    const record: RememberedAdmin = {
      email: email.trim(),
      expiresAt: Date.now() + THIRTY_DAYS_MS,
    };
    window.localStorage.setItem(REMEMBER_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage quota or private browsing errors cleanly
  }
}

export function clearRememberedEmail(): void {
  try {
    window.localStorage.removeItem(REMEMBER_STORAGE_KEY);
  } catch {
    // Ignore storage access errors cleanly
  }
}
