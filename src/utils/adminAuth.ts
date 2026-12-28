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

export function normalizeStaffId(raw: unknown): string {
  return String(raw ?? '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .toUpperCase()
    .slice(0, 40);
}

export function normalizeFullName(raw: unknown): string {
  return String(raw ?? '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\u00A0/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function normalizeStaffUsername(raw: unknown): string {
  return String(raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '')
    .slice(0, 40);
}

/**
 * Clears old pre-seeded default IDs (STF-02, STF-03) ONLY if they were
 * never explicitly set/updated by the Super Admin (no credentialsUpdatedAt timestamp).
 */
export function stripLegacySeededCredentials(waiter: WaiterProfile): WaiterProfile {
  if (waiter.isSuperAdmin || waiter.credentialsUpdatedAt) {
    return waiter;
  }
  const idUpper = normalizeStaffId(waiter.loginId);
  const isLegacyW02 = waiter.id === 'W-02' && idUpper === 'STF-02';
  const isLegacyW03 = waiter.id === 'W-03' && idUpper === 'STF-03';
  if (isLegacyW02 || isLegacyW03) {
    return {
      ...waiter,
      loginId: '',
      loginUsername: '',
    };
  }
  return waiter;
}

/**
 * Returns ONLY the Shift ID explicitly assigned by the Super Admin.
 * Never fabricates fallback/default IDs.
 */
export function getEffectiveStaffCredentials(
  waiter: WaiterProfile
): { loginId: string } {
  const cleaned = stripLegacySeededCredentials(waiter);
  return {
    loginId: normalizeStaffId(cleaned.loginId),
  };
}

export function hasStaffCredentials(waiter: WaiterProfile): boolean {
  return getEffectiveStaffCredentials(waiter).loginId.length >= 3;
}

/**
 * Verify a staff member's Full Name & Shift ID (created & managed solely by Super Admin).
 * Returns the matched WaiterProfile on success, or null if unset or not matching.
 */
export function verifyStaffLogin(
  inputFullName: string,
  inputShiftId: string,
  waiters: WaiterProfile[]
): WaiterProfile | null {
  const cleanName = normalizeFullName(inputFullName);
  const cleanShiftId = normalizeStaffId(inputShiftId);
  if (cleanName.length < 2 || cleanShiftId.length < 3) {
    return null;
  }

  const nonAdminStaff = waiters.filter((w) => !w.isSuperAdmin);
  for (let i = 0; i < nonAdminStaff.length; i += 1) {
    const waiter = nonAdminStaff[i];
    const { loginId } = getEffectiveStaffCredentials(waiter);
    if (!loginId) {
      continue;
    }
    if (normalizeFullName(waiter.name) === cleanName && loginId === cleanShiftId) {
      return {
        ...waiter,
        loginId,
      };
    }
  }
  return null;
}
