// Browse-only static preview of Belinda Blossoms, published to GitHub Pages.
// It reuses the shop's components and data (read from the seeded database at
// build time) but has no cart, accounts or payments. Build with `npm run preview:build`.
import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // GitHub Pages serves a project site under /<repo-name>/.
  basePath: process.env.PREVIEW_BASE_PATH ?? "/Belinda-blossoms",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  // The preview imports components and libraries from ../src.
  turbopack: { root: path.join(__dirname, "..") },
};

export default nextConfig;
