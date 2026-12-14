import { registerAs } from '@nestjs/config';
import { EEnvironment } from './config.enum.ts';
import type { IAppConfig } from './config.interface.ts';
import { validateEnvironment } from './config.validation.ts';

export const configure = registerAs('app', (): IAppConfig => {
  const env = validateEnvironment(process.env);

  return {
    nodeEnv: env.NODE_ENV ?? EEnvironment.Development,
    name: env.APP_NAME ?? 'boilerplate',
    workingDirectory: process.cwd(),
    frontendDomain: env.FRONTEND_DOMAIN,
    backendDomain:
      env.BACKEND_DOMAIN ?? `http://localhost:${env.APP_PORT ?? env.PORT ?? 3000}`,
    corsOrigins: (env.APP_CORS_ORIGINS || env.FRONTEND_DOMAIN || '*')
      .split(',')
      .map((origin) => origin.trim())
      .filter((origin) => origin.length > 0),
    port: env.APP_PORT ?? env.PORT ?? 3000,
    apiPrefix: env.API_PREFIX ?? 'api',
    swaggerPath: env.SWAGGER_PATH ?? 'swagger',
    swaggerVersion: env.SWAGGER_VERSION ?? '1.0',
    swaggerEnabled: (env.SWAGGER_ENABLED ?? 'true') === 'true',
  };
});
