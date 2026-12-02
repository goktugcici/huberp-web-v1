import { afterEach, describe, expect, it } from 'vitest';
import { getJwtSecret } from './auth.config.js';

describe('getJwtSecret', () => {
  const origEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...origEnv };
  });

  it('throws in production when secret env var is missing', () => {
    process.env.NODE_ENV = 'production';
    delete process.env.JWT_ACCESS_SECRET;
    expect(() => getJwtSecret('JWT_ACCESS_SECRET', 'dev-access-secret')).toThrow(/JWT_ACCESS_SECRET/);
  });

  it('returns configured secret in production', () => {
    process.env.NODE_ENV = 'production';
    process.env.JWT_ACCESS_SECRET = 'strong-prod-secret';
    expect(getJwtSecret('JWT_ACCESS_SECRET', 'dev-access-secret')).toBe('strong-prod-secret');
  });

  it('falls back to dev secret outside production', () => {
    process.env.NODE_ENV = 'development';
    delete process.env.JWT_REFRESH_SECRET;
    expect(getJwtSecret('JWT_REFRESH_SECRET', 'dev-refresh-secret')).toBe('dev-refresh-secret');
  });
});
