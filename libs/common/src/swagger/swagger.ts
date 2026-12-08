import { applyDecorators, type INestApplication } from '@nestjs/common';
import { ApiBearerAuth, DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function Auth() {
  return applyDecorators(ApiBearerAuth('access-token'));
}

export function RefreshAuth() {
  return applyDecorators(ApiBearerAuth('refresh-token'));
}

export interface SwaggerOptions {
  title: string;
  server: string;
  baseUrl: string;
  path: string;
  version: string;
}

export function setupSwagger(app: INestApplication, options: SwaggerOptions): void {
  const serverUrl = `${options.server.replace(/\/+$/, '')}/${options.baseUrl.replace(/^\/+|\/+$/g, '')}`;
  const config = new DocumentBuilder()
    .setTitle(options.title)
    .setVersion(options.version)
    .addServer(serverUrl)
    .addBearerAuth({ type: 'http', scheme: 'bearer' }, 'access-token')
    .addBearerAuth({ type: 'http', scheme: 'bearer' }, 'refresh-token')
    .build();

  const document = SwaggerModule.createDocument(app, config, {
    ignoreGlobalPrefix: true,
  });
  SwaggerModule.setup(options.path, app, document);
}
