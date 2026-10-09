/**
 * ClassMate Subscription & Administrator Configuration
 *
 * ADMINISTRATOR SETUP INSTRUCTIONS:
 * 1. ADMIN_EMAIL is set to your administrator account: fuysan7@gmail.com
 * 2. Set WHATSAPP_PHONE_NUMBER to your WhatsApp number (with international country code, digits only).
 *    For example, if your number is Sri Lanka (+94) 77 123 4567, enter: "94771234567"
 *    Do NOT include '+', spaces, dashes, or parentheses.
 */

export const ADMIN_CONFIG = {
  // Authorized Administrator Email (Enforced in Firestore Security Rules)
  ADMIN_EMAIL: 'fuysan7@gmail.com',

  // Administrator WhatsApp Phone Number (Digits only, including country code)
  // Example for Sri Lanka (+94 77 123 4567): '94771234567'
  WHATSAPP_PHONE_NUMBER: '', // <-- ADMIN: ENTER YOUR WHATSAPP NUMBER HERE (e.g. '94771234567')

  // Pro Subscription pricing & terms
  PRO_PRICE_LKR: 1500,
  PRO_DURATION_DAYS: 30,
  FREE_CLASS_LIMIT: 2,
};

/**
 * Helper to build the prefilled WhatsApp URL for a teacher requesting Pro access.
 */
export function getProAccessWhatsAppUrl(teacherEmail: string, teacherName?: string): {
  url: string;
  isConfigured: boolean;
  message: string;
} {
  const sanitizedNumber = ADMIN_CONFIG.WHATSAPP_PHONE_NUMBER.trim().replace(/[^0-9]/g, '');
  const message = `Hello ClassMate Administrator,\n\nI would like to request Pro Plan access (LKR ${ADMIN_CONFIG.PRO_PRICE_LKR.toLocaleString()} for ${ADMIN_CONFIG.PRO_DURATION_DAYS} days) for my account.\n\nTeacher Name: ${teacherName || 'Teacher'}\nRegistered Email: ${teacherEmail}\n\nI have completed the manual payment / would like payment details to confirm. Thank you!`;

  if (!sanitizedNumber) {
    // If not configured, provide a generic wa.me link with the message so it still opens WhatsApp
    return {
      url: `https://wa.me/?text=${encodeURIComponent(message)}`,
      isConfigured: false,
      message,
    };
  }

  return {
    url: `https://wa.me/${sanitizedNumber}?text=${encodeURIComponent(message)}`,
    isConfigured: true,
    message,
  };
}
