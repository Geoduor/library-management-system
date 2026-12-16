// Tokens signed with a known fallback secret can be forged by anyone who has
// read this repository, so production refuses to start without JWT_SECRET.
export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (secret) {
    return secret;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be set in production');
  }
  return 'dev-jwt-secret';
}
