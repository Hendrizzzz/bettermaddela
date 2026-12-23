/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  poweredByHeader: false,
  reactStrictMode: true,
  // Puts the commit in every page, so the site watch can tell if the newest one is live.
  generateBuildId: () => process.env.VERCEL_GIT_COMMIT_SHA ?? null,
};

export default nextConfig;
