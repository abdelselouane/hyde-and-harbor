import path from 'node:path';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Lets every partial write `@use 'abstracts' as *;` instead of a relative path.
  sassOptions: { includePaths: [path.join(process.cwd(), 'styles')] },
};
export default nextConfig;
