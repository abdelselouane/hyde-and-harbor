import path from 'node:path';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',                       // small production image (see Dockerfile)
  sassOptions: { includePaths: [path.join(process.cwd(), 'styles')] },
  images: {
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost' },
      { protocol: 'http', hostname: 'cms-api' },
      { protocol: 'http', hostname: 'cms-admin' },
      { protocol: 'https', hostname: '**.hydeandharbor.com' },
      { protocol: 'https', hostname: '**.r2.cloudflarestorage.com' },
    ],
  },
};
export default nextConfig;
