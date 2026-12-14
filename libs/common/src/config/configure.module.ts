import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { configure } from './configure.ts';
import { redisConfig } from './redis/redis.config.ts';
import { minioConfig } from './minio/minio.config.ts';
import { grpcConfig } from './grpc/grpc.config.ts';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configure, redisConfig, minioConfig, grpcConfig],
    }),
  ],
})
export class AppConfigModule {}
