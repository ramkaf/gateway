import { Module } from '@nestjs/common';
import {
  AppConfigModule,
  RabbitMQModule,
  RedisModule,
  MinioModule,
  MINIO_STORAGE,
  REDIS_CONNECTIONS,
  RabbitMQService,
  type IMinioStorage,
  type RedisConnections,
  type MinioConfig,
  type RedisConfig,
  type GrpcConfig,
} from '@libs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller.ts';
import { AppService } from './app.service.ts';
import { WorkflowClientModule } from '@afra/service-wire';
import { HealthModule } from '@afra/health-check';

@Module({
  imports: [
    AppConfigModule,
    RabbitMQModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        url: config.get<string>(
          'RABBITMQ_URL',
          'amqp://localhost:5672?heartbeat=30',
        ),
        topologyPath: config.get<string>(
          'RABBITMQ_TOPOLOGY_PATH',
          'config/rabbitmq.topology.json',
        ),
      }),
    }),
    RedisModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        redis: config.getOrThrow<RedisConfig>('redis'),
      }),
    }),
    MinioModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        config.getOrThrow<MinioConfig>('minio'),
    }),
    HealthModule.forRootAsync({
      transports: { http: { enabled: true } },
      inject: [REDIS_CONNECTIONS, MINIO_STORAGE, RabbitMQService],
      useFactory: (
        redis: RedisConnections,
        minio: IMinioStorage,
        rabbitmq: RabbitMQService,
      ) => ({
        service: 'boilerplate-rest',
        checks: {
          redis: { type: 'redis', connection: redis.db() },
          minio: { type: 'minio', connection: minio },
          rabbitmq: { type: 'rabbitmq', connection: rabbitmq },
        },
      }),
    }),
    WorkflowClientModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        url: config.getOrThrow<GrpcConfig>('grpc').workflowUrl,
      }),
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
