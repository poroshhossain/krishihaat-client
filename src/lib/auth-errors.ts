/** Actionable message for Better Auth client failures instead of generic text. */
export function authErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) {
    if (/failed to fetch|networkerror|load failed/i.test(error.message)) {
      return "Cannot reach the authentication server. Check your connection and try again.";
    }
    return error.message;
  }
  return fallback;
}
