export function getJwtSecret(envKey, devFallback) {
    const secret = process.env[envKey];
    if (secret)
        return secret;
    if (process.env.NODE_ENV === 'production') {
        throw new Error(`${envKey} environment variable must be set in production.`);
    }
    return devFallback;
}
