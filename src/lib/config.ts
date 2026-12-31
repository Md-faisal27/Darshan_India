/**
 * Feature flags for WayVoice.
 * Payments & paywalls are disabled by default for now.
 * Set NEXT_PUBLIC_PAYMENTS_ENABLED=true in .env.local to re-enable Day Pass / Trip Pack checkout.
 */
export const PAYMENTS_ENABLED = process.env.NEXT_PUBLIC_PAYMENTS_ENABLED === "true";
