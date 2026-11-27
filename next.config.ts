import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Next.js caps Server Action request bodies at 1MB by default. The
    // admin article form submits the cover image (and now, optionally, a
    // PDF attachment) as part of the same Server Action request, and a
    // single photo from a phone is often well over 1MB on its own — so
    // every save with an image attached was silently rejected with a
    // "Body exceeded 1 MB limit" 413 error. Raised to accommodate a
    // decent-sized cover image plus a PDF article attachment together.
    //
    // Raised again to 150mb so the admin form can also carry a video file
    // (e.g. a recorded interview). The admin pages sit behind the proxy
    // (src/proxy.ts), which buffers request bodies up to its own limit
    // (10MB by default), so that limit has to be raised to match.
    serverActions: {
      bodySizeLimit: "150mb",
    },
    proxyClientMaxBodySize: "150mb",
  },
};

export default nextConfig;
