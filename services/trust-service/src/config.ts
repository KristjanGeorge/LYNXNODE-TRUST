import { z } from 'zod';

const configSchema = z.object({
  port: z.coerce.number().int().min(1).max(65535).default(7000),
  databaseUrl: z.string().url(),
  smartlabServiceUrl: z.string().url().default('http://smartlab-service:5000'),
  neuroMarketServiceUrl: z.string().url().default('http://marketplace-service:3003'),
  neuroIdServiceUrl: z.string().url().default('http://neuro-id-service:6000'),
  minioEndpoint: z.string().default('minio'),
  minioPort: z.coerce.number().default(9000),
  minioAccessKey: z.string().default('neuron_minio'),
  minioSecretKey: z.string().default('neuron_minio_secret'),
  minioBucket: z.string().default('lynxnode-trust'),
  jwtSecret: z.string().min(32),
  lynxnodeTrustDid: z.string().startsWith('did:').default('did:neuron:cl:lynxnode-trust'),
});

const parsed = configSchema.safeParse({
  port: process.env['PORT'],
  databaseUrl: process.env['DATABASE_URL'],
  smartlabServiceUrl: process.env['SMARTLAB_SERVICE_URL'],
  neuroMarketServiceUrl: process.env['NEURO_MARKET_SERVICE_URL'],
  neuroIdServiceUrl: process.env['NEURO_ID_SERVICE_URL'],
  minioEndpoint: process.env['MINIO_ENDPOINT'],
  minioPort: process.env['MINIO_PORT'],
  minioAccessKey: process.env['MINIO_ACCESS_KEY'],
  minioSecretKey: process.env['MINIO_SECRET_KEY'],
  minioBucket: process.env['MINIO_BUCKET'],
  jwtSecret: process.env['JWT_SECRET'],
  lynxnodeTrustDid: process.env['LYNXNODE_TRUST_DID'],
});

if (!parsed.success) {
  console.error('Invalid configuration:', parsed.error.flatten());
  process.exit(1);
}

export const config = parsed.data;
