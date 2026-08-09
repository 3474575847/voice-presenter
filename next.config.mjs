/** @type {import('next').NextConfig} */
const isElectronExport = process.env.ELECTRON_BUILD === "true";

const nextConfig = {
  output: isElectronExport ? "export" : "standalone",
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  trailingSlash: isElectronExport,
};

export default nextConfig;
