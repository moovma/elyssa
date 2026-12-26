/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  // One address for everything: moovma.tn (printed as a QR code on the back of Elyssa) and the Vercel main-branch
  // address forward permanently to https://www.moovma.tn, keeping the page path. Preview deployments are not touched.
  async redirects() {
    return [
      ...['moovma.tn', 'moovma-git-main-moovma.vercel.app'].map((host) => ({
        source: '/:path*',
        has: [{ type: 'host', value: host }],
        destination: 'https://www.moovma.tn/:path*',
        permanent: true,
      })),
      // Elyssa projects moved into Elyssa's area (19 Dec 2026): old links keep working
      { source: '/projects', destination: '/elyssa/projects', permanent: true },
      { source: '/projects/:slug', destination: '/elyssa/projects/:slug', permanent: true },
      // Motion projects parked for a later block (21 Dec 2026): temporary, the pages come back later
      { source: '/elyssa/projects/motion-numbers', destination: '/elyssa/projects', permanent: false },
      { source: '/elyssa/projects/which-side', destination: '/elyssa/projects', permanent: false },
      { source: '/elyssa/projects/tap-tap', destination: '/elyssa/projects', permanent: false },
      { source: '/elyssa/projects/step-counter', destination: '/elyssa/projects', permanent: false },
      { source: '/elyssa/projects/step-buddy', destination: '/elyssa/projects', permanent: false },
    ];
  },
  // AR poster page: plain files in public/blink (made by poster/ar-poster/src/publish.py)
  async rewrites() {
    return [{ source: '/blink', destination: '/blink/index.html' }];
  },
  async headers() {
    return [
      {
        // Security headers on every page (owner, 20 Dec 2026). Kept compatible with the YouTube videos,
        // Vercel analytics and the Web Serial upload (serial / usb stay allowed for this site only).
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'" },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), serial=(self), usb=(self)' },
        ],
      },
      {
        // The AR poster page needs the camera; every other page keeps it blocked. Must stay after the rule above.
        source: '/blink',
        headers: [
          { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=(), payment=(), serial=(), usb=()' },
        ],
      },
      {
        source: '/elyssa_3d/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
