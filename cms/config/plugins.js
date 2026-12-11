// Upload provider: local disk (volume) unless UPLOAD_PROVIDER=s3, which targets any S3-compatible bucket (Cloudflare R2).
module.exports = ({ env }) => ({
  graphql: {
    enabled: true,
    config: {
      endpoint: '/graphql',
      shadowCRUD: true,
      playgroundAlways: env('APP_ENV', 'dev') !== 'prod',
      depthLimit: 10,
      amountLimit: 100,
      apolloServer: { tracing: false, introspection: env('APP_ENV', 'dev') !== 'prod' },
    },
  },
  upload: {
    config:
      env('UPLOAD_PROVIDER', 'local') === 's3'
        ? {
            provider: 'aws-s3',
            providerOptions: {
              baseUrl: env('UPLOAD_PUBLIC_URL'),           // e.g. https://media.hydeandharbor.com
              rootPath: env('UPLOAD_ROOT_PATH', env('APP_ENV', 'dev')), // one folder per environment in the bucket
              s3Options: {
                credentials: { accessKeyId: env('S3_ACCESS_KEY_ID'), secretAccessKey: env('S3_SECRET_ACCESS_KEY') },
                region: env('S3_REGION', 'auto'),
                endpoint: env('S3_ENDPOINT'),            // R2: https://<account>.r2.cloudflarestorage.com
                params: { Bucket: env('S3_BUCKET') },
              },
            },
            actionOptions: { upload: {}, uploadStream: {}, delete: {} },
          }
        : { sizeLimit: 64 * 1024 * 1024 },
  },
  'users-permissions': { config: { jwtSecret: env('JWT_SECRET') } },
});
