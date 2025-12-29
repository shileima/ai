const path = require('path');

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@ai-sdk/react', 'ai', '@ai-sdk/langchain'],
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      'ai': path.resolve(__dirname, '../../packages/ai/src/index.ts'),
      '@ai-sdk/langchain': path.resolve(__dirname, '../../packages/langchain/src/index.ts'),
    };
    return config;
  },
};

module.exports = nextConfig;
