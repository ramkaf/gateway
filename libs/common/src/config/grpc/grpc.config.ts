import { registerAs } from '@nestjs/config';
import { readGrpcConfig } from './grpc.env.ts';

export const grpcConfig = registerAs('grpc', () => readGrpcConfig());
