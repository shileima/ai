const path = require('path');

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@ai-sdk/react', 'ai', '@ai-sdk/google-vertex'],
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      'ai': path.resolve(__dirname, '../../packages/ai/src/index.ts'),
      '@ai-sdk/google-vertex': path.resolve(__dirname, '../../packages/google-vertex/src/index.ts'),
      '@ai-sdk/google-vertex/edge': path.resolve(__dirname, '../../packages/google-vertex/src/edge/index.ts'),
    };
    return config;
  },
};

module.exports = nextConfig;
