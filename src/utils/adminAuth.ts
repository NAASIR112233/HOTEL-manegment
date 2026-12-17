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
 * Verify whether provided PIN is valid for Staff / Waiters
 */
export function verifyStaffPin(inputPin: string): boolean {
  const cleanPin = inputPin.trim().toLowerCase();
  return STAFF_ACCEPTED_PINS.includes(cleanPin);
}
