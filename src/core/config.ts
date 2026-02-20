/**
 * @file core/config.ts
 * @description Environment configuration and validation
 */

import dotenv from 'dotenv';

dotenv.config();

interface Config {
  server: {
    port: number;
    nodeEnv: 'development' | 'production' | 'test';
    appName: string;
  };
  database: {
    url: string;
  };
  jwt: {
    secret: string;
    expiration: string;
    refreshSecret: string;
    refreshExpiration: string;
  };
  cookie: {
    secure: boolean;
    httpOnly: boolean;
    sameSite: 'strict' | 'lax' | 'none';
  };
  logging: {
    level: 'error' | 'warn' | 'info' | 'debug';
  };
}

const getConfig = (): Config => {
  const nodeEnv = (process.env.NODE_ENV || 'development') as Config['server']['nodeEnv'];

  const config: Config = {
    server: {
      port: parseInt(process.env.PORT || '3000', 10),
      nodeEnv,
      appName: process.env.APP_NAME || 'CleanBackendTemplate',
    },
    database: {
      url: process.env.DATABASE_URL || '',
    },
    jwt: {
      secret: process.env.JWT_SECRET || '',
      expiration: process.env.JWT_EXPIRATION || '7d',
      refreshSecret: process.env.JWT_REFRESH_SECRET || '',
      refreshExpiration: process.env.JWT_REFRESH_EXPIRATION || '30d',
    },
    cookie: {
      secure: process.env.COOKIE_SECURE === 'true',
      httpOnly: process.env.COOKIE_HTTP_ONLY !== 'false',
      sameSite: (process.env.COOKIE_SAME_SITE || 'strict') as Config['cookie']['sameSite'],
    },
    logging: {
      level: (process.env.LOG_LEVEL || 'info') as Config['logging']['level'],
    },
  };

  validateConfig(config);
  return config;
};

const validateConfig = (config: Config): void => {
  const requiredFields = [
    { path: 'database.url', value: config.database.url },
    { path: 'jwt.secret', value: config.jwt.secret },
    { path: 'jwt.refreshSecret', value: config.jwt.refreshSecret },
  ];

  const missingFields = requiredFields.filter(field => !field.value);

  if (missingFields.length > 0) {
    const missing = missingFields.map(f => f.path).join(', ');
    throw new Error(`Missing required environment variables: ${missing}`);
  }

  if (config.jwt.secret.length < 32 && config.server.nodeEnv === 'production') {
    throw new Error('JWT_SECRET must be at least 32 characters in production');
  }

  if (config.jwt.refreshSecret.length < 32 && config.server.nodeEnv === 'production') {
    throw new Error('JWT_REFRESH_SECRET must be at least 32 characters in production');
  }
};

export const config = getConfig();
