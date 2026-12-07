/**
 * Centralized environment configuration.
 * Everything the app needs is read here exactly once, validated, and exported.
 */
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const toBool = (value, fallback = false) => {
  if (value === undefined || value === null || value === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
};

const toInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';
const isTest = nodeEnv === 'test';

const jwtSecret = process.env.JWT_SECRET || (isProduction ? '' : 'aquapure-dev-secret-change-me');
if (isProduction && (!jwtSecret || jwtSecret === 'aquapure-dev-secret-change-me' || jwtSecret.length < 32)) {
  throw new Error('JWT_SECRET must be set to a strong secret (at least 32 characters) in production.');
}

const env = {
  nodeEnv,
  port: toInt(process.env.PORT, 5000),

  // Mongo
  mongoUri: process.env.MONGODB_URI || '',
  // When true (or when MONGODB_URI is missing in non-production) the app boots
  // an ephemeral in-memory MongoDB so the system is runnable without a local mongod.
  useMemoryDb: toBool(process.env.USE_MEMORY_DB, false),
  dbName: process.env.MONGODB_DB_NAME || 'aquapure',
  memoryDbPort: toInt(process.env.MEMORY_DB_PORT, 27018),

  // Seed the demo data automatically when the database is empty on boot (disabled in production by default).
  autoSeed: toBool(process.env.AUTO_SEED, !isProduction),

  // Auth
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '12h',
  bcryptRounds: toInt(process.env.BCRYPT_ROUNDS, 12),

  // HTTP
  corsOrigins: (
    process.env.CORS_ORIGINS ||
    'http://localhost:3000'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  rateLimitWindowMs: toInt(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  rateLimitMax: toInt(process.env.RATE_LIMIT_MAX, 1000),
  authRateLimitMax: toInt(process.env.AUTH_RATE_LIMIT_MAX, 15),

  isProduction,
  isTest,
};

module.exports = env;
