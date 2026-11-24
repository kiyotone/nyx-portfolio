/** @type {import('next').NextConfig} */

/* Static export: the whole site is plain files in out/, so it hosts free on
   GitHub Pages, Cloudflare Pages, Vercel, or behind Caddy. On a GitHub Pages
   project site (kiyotone.github.io/<repo>) the workflow sets the base path;
   on a custom domain or user site it stays empty. */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

const nextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  devIndicators: false,
};

export default nextConfig;
