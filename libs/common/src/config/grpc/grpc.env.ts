export interface GrpcConfig {
  workflowUrl: string;
}

export function readGrpcConfig(env: NodeJS.ProcessEnv = process.env): GrpcConfig {
  const workflowUrl = env.WORKFLOW_GRPC_URL?.trim();
  if (!workflowUrl) {
    throw new Error('Missing environment variable: WORKFLOW_GRPC_URL');
  }

  return { workflowUrl };
}
