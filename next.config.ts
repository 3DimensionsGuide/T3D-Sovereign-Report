import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // `sweph` (the Transits engine's ephemeris binding) needs the same
  // treatment as `swisseph` below and for the same reason: both resolve
  // their compiled `.node` binary at require-time by reading their own
  // `__dirname`, and Turbopack/webpack rewrite that when the package gets
  // bundled instead of required from node_modules as-is — which breaks
  // the binary lookup even though the right prebuild is sitting right
  // there on disk (confirmed directly: node-gyp-build throws "No native
  // build was found" with `loaded from: /ROOT/node_modules/sweph`, a
  // bundler-rewritten path that was never a real directory).
  serverExternalPackages: ['swisseph', 'sweph'],
  // The compiled swisseph.node / sweph.node binaries are loaded
  // dynamically by each addon's own loader code, which Next.js's
  // automatic file-tracing doesn't reliably detect. This forces them into
  // any API route's deployed function bundle so they're actually present
  // at runtime. sweph ships one prebuild per platform+arch under
  // prebuilds/ (unlike swisseph's single build/Release/ output), so the
  // glob has to reach all of them rather than just the current machine's.
  outputFileTracingIncludes: {
    '/api/**': [
      './node_modules/swisseph/build/Release/*.node',
      './node_modules/sweph/prebuilds/**/*.node',
      // The astronomy data files. Without them the Nodes drift by several arc-seconds; see src/server/ephemeris.ts.
      './node_modules/swisseph/ephe/sepl_18.se1',
      './node_modules/swisseph/ephe/semo_18.se1',
      // The pictures the reports draw. Next finds most of them by itself; naming them makes sure none is left behind.
      './src/lib/report/assets/**/*.jpg',
    ],
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    // Next 16 refuses any quality that is not listed here, so a `quality` prop
    // on its own silently 400s. 50 exists for the hero seal: a detailed gold
    // engraving on alpha, which AVIF prices steeply. At 1080px it costs 321 KB
    // against 555 KB at the default, and the two are indistinguishable on the
    // lettering and gradients, which is where codec damage shows first.
    qualities: [50, 75],
  },
  // One calculator: the one on the homepage. Old links to /calculator land there.
  async redirects() {
    return [{ source: '/calculator', destination: '/#calculator', permanent: true }];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options',        value: 'DENY'    },
        ],
      },
      // Files that never change under the same name. Without this the browser asks about every one on every visit.
      { source: '/fonts/web/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/glass/:file*',     headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=31536000' }] },
    ];
  },
};

export default nextConfig;
