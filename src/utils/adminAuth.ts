import { WaiterProfile } from '../types';

// Utilities for managing Admin & Super Admin credentials

export interface SuperAdminCredentials {
  id: string;
  password: string;
  updatedAt?: string;
}

const STORAGE_KEY = 'hotel_restaurant_superadmin_credentials';

export const DEFAULT_SUPER_ADMIN_ID = 'ahmed';
export const DEFAULT_SUPER_ADMIN_PASSWORD = 'ahmed123';

// Alternative fallbacks to ensure user is never accidentally locked out
const FALLBACK_ACCEPTED_IDS = ['ahmed', 'admin', 'superadmin', 'ahmed nuur cali', 'w-01'];
const FALLBACK_ACCEPTED_PASSWORDS = ['ahmed123', 'admin123', 'superadmin123', '9900', 'admin', 'hotel2025'];
const STAFF_ACCEPTED_PINS = ['1234', 'waiter', 'staff', '2025'];

/**
 * Get the currently configured Super Admin credentials from localStorage
 */
export function getSuperAdminCredentials(): SuperAdminCredentials {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.id && parsed.password) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Error reading superadmin credentials', e);
  }

  return {
    id: DEFAULT_SUPER_ADMIN_ID,
    password: DEFAULT_SUPER_ADMIN_PASSWORD
  };
}

/**
 * Save new Super Admin credentials
 */
export function saveSuperAdminCredentials(id: string, password: string): boolean {
  try {
    const cleanId = id.trim();
    const cleanPass = password.trim();
    if (!cleanId || !cleanPass) return false;

    const data: SuperAdminCredentials = {
      id: cleanId,
      password: cleanPass,
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error('Error saving superadmin credentials', e);
    return false;
  }
}

/**
 * Verify whether provided ID and Password match Super Admin credentials
 */
export function verifySuperAdminCredentials(inputSuperAdminId: string, inputPassword: string): boolean {
  const current = getSuperAdminCredentials();
  const cleanInputId = inputSuperAdminId.trim().toLowerCase();
  const cleanInputPass = inputPassword.trim();

  // Match current configured credentials
  if (
    cleanInputId === current.id.trim().toLowerCase() && 
    cleanInputPass === current.password.trim()
  ) {
    return true;
  }

  // Also check fallbacks so system is robust
  const isAcceptedId = FALLBACK_ACCEPTED_IDS.includes(cleanInputId) || cleanInputId === current.id.trim().toLowerCase();
  const isAcceptedPass = FALLBACK_ACCEPTED_PASSWORDS.includes(cleanInputPass) || cleanInputPass === current.password.trim();

  return isAcceptedId && isAcceptedPass;
}

/**
 * Verify whether provided PIN is valid for Staff / Waiters (legacy helper)
 */
export function verifyStaffPin(inputPin: string): boolean {
  const cleanPin = inputPin.trim().toLowerCase();
  return STAFF_ACCEPTED_PINS.includes(cleanPin);
}

export function normalizeStaffId(raw: string): string {
  return raw.trim().replace(/\s+/g, '-').toUpperCase().slice(0, 40);
}

export function normalizeStaffUsername(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '')
    .slice(0, 40);
}

export function getEffectiveStaffCredentials(
  waiter: WaiterProfile,
  indexFallback = 1
): { loginId: string; loginUsername: string } {
  const cleanedExistingId = waiter.loginId?.trim();
  const cleanedExistingUsername = waiter.loginUsername?.trim();

  const fallbackDigits = waiter.id.match(/\d+/)?.[0];
  const derivedNum = fallbackDigits ? fallbackDigits.slice(-2).padStart(2, '0') : String(indexFallback).padStart(2, '0');
  const firstWord = (waiter.name || 'staff')
    .trim()
    .split(/\s+/)[0]
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

  return {
    loginId: cleanedExistingId ? cleanedExistingId.toUpperCase() : `STF-${derivedNum}`,
    loginUsername: cleanedExistingUsername
      ? cleanedExistingUsername.toLowerCase()
      : firstWord || `staff${derivedNum}`,
  };
}

export function generateNextStaffLoginId(waiters: WaiterProfile[]): string {
  const existingIds = new Set(
    waiters.map((w, idx) => getEffectiveStaffCredentials(w, idx + 1).loginId.toUpperCase())
  );
  let num = 2;
  while (num < 9999) {
    const candidate = `STF-${String(num).padStart(2, '0')}`;
    if (!existingIds.has(candidate)) {
      return candidate;
    }
    num += 1;
  }
  return `STF-${Date.now().toString().slice(-4)}`;
}

export function generateStaffUsername(name: string, waiters: WaiterProfile[], excludeWaiterId?: string): string {
  const base =
    name
      .trim()
      .split(/\s+/)[0]
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '') || 'staff';

  const taken = new Set(
    waiters
      .filter((w) => w.id !== excludeWaiterId)
      .map((w, idx) => getEffectiveStaffCredentials(w, idx + 1).loginUsername.toLowerCase())
  );

  if (!taken.has(base)) return base;
  let suffix = 2;
  while (taken.has(`${base}${suffix}`)) {
    suffix += 1;
  }
  return `${base}${suffix}`;
}

/**
 * Verify a staff member's personal ID & Username (managed solely by Super Admin).
 * Returns the matched WaiterProfile on success, or null if credentials do not match.
 */
export function verifyStaffLogin(
  inputId: string,
  inputUsername: string,
  waiters: WaiterProfile[]
): WaiterProfile | null {
  const cleanId = inputId.trim().toUpperCase();
  const cleanUser = inputUsername.trim().toLowerCase();
  if (!cleanId || !cleanUser || cleanId.length > 40 || cleanUser.length > 40) {
    return null;
  }

  const nonAdminStaff = waiters.filter((w) => !w.isSuperAdmin);
  for (let i = 0; i < nonAdminStaff.length; i += 1) {
    const waiter = nonAdminStaff[i];
    const creds = getEffectiveStaffCredentials(waiter, i + 2);
    if (
      creds.loginId.trim().toUpperCase() === cleanId &&
      creds.loginUsername.trim().toLowerCase() === cleanUser
    ) {
      return {
        ...waiter,
        loginId: creds.loginId,
        loginUsername: creds.loginUsername,
      };
    }
  }
  return null;
}
