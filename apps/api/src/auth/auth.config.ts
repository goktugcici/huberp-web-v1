export function getJwtSecret(
  envKey: 'JWT_ACCESS_SECRET' | 'JWT_REFRESH_SECRET',
  devFallback: string
): string {
  const secret = process.env[envKey];
  if (secret) return secret;

  if (process.env.NODE_ENV === 'production') {
    throw new Error(`${envKey} environment variable must be set in production.`);
  }

  return devFallback;
}
