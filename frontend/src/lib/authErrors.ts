/**
 * Map Supabase auth errors to user-friendly messages.
 */
export function getAuthErrorMessage(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err);
  const lower = message.toLowerCase();

  if (lower.includes('email rate limit') || lower.includes('rate limit exceeded')) {
    return "Too many sign-up or login attempts. Please try again in about an hour, or log in if you already have an account.";
  }
  if (lower.includes('invalid login credentials') || lower.includes('invalid_credentials')) {
    return 'Invalid email or password. Please try again.';
  }
  if (lower.includes('user already registered') || lower.includes('already registered')) {
    return 'An account with this email already exists. Try logging in instead.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Please confirm your email using the link we sent you, then try logging in.';
  }

  return message || 'Something went wrong. Please try again.';
}
