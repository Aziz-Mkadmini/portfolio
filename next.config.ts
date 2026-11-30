import type { NextConfig } from "next";

// Next's dev runtime (React Refresh) needs eval; production keeps the strict policy.
const scriptSrc =
  process.env.NODE_ENV === "development"
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
    : "script-src 'self' 'unsafe-inline'";

// The 3D galleries (public/fakhfakh and public/artiste) need the camera for
// "Voir chez moi", WebXR for wall AR, three.js / model-viewer / QR libraries from jsDelivr,
// Google Fonts and blob: URLs for the generated 3D model and photos. Those permissions are
// granted to /fakhfakh and /artiste only; every other route keeps the strict policy below.
const fakhfakhCsp = [
  "default-src 'self'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: mediastream:",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://cdn.jsdelivr.net",
  "connect-src 'self' blob: data: https:",
  "worker-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

// BIF Cosmétique (public/bif) is a multi-page static e-commerce concept: Google Fonts,
// inline scripts, localStorage cart, WhatsApp links. No camera or third-party scripts.
const bifCsp = [
  "default-src 'self'",
  "img-src 'self' data: https:",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "script-src 'self' 'unsafe-inline'",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const bifHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Content-Security-Policy", value: bifCsp },
];

// VÉLORIX (public/velorix) is a multi-page static luxury motorcycle concept: scroll-scrubbed
// video and frame sequences, Google Fonts files and remote poster images. No third-party scripts.
const velorixCsp = [
  "default-src 'self'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob:",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data: https://fonts.gstatic.com",
  "script-src 'self' 'unsafe-inline'",
  "connect-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const velorixHeaders = bifHeaders.map((h) =>
  h.key === "Content-Security-Policy" ? { ...h, value: velorixCsp } : h,
);

// Madame Bourguiba (public/madame-bourguiba) is a bridal-rental proposal: Google Fonts,
// the shop scene via images.higgs.ai, Supabase client from jsDelivr (demo mode until keys
// are set), and a Google Maps embed in the contact panel.
const bourguibaCsp = [
  "default-src 'self'",
  "img-src 'self' data: blob: https://images.higgs.ai https://d8j0ntlcm91z4.cloudfront.net",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net",
  "connect-src 'self' https://*.supabase.co",
  "frame-src https://www.google.com https://maps.google.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const bourguibaHeaders = bifHeaders.map((h) =>
  h.key === "Content-Security-Policy" ? { ...h, value: bourguibaCsp } : h,
);

const galleryHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(self), xr-spatial-tracking=(self), microphone=(), geolocation=()" },
  { key: "Content-Security-Policy", value: fakhfakhCsp },
];

const gallerySlugs = ["fakhfakh", "artiste"];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
    ],
  },
  // /fakhfakh and /artiste -> each gallery's static index.html
  // /bif, /velorix and /madame-bourguiba -> each site's home page (a redirect, so relative links between pages keep working)
  async redirects() {
    return [
      { source: "/bif", destination: "/bif/index.html", permanent: false },
      { source: "/bif/", destination: "/bif/index.html", permanent: false },
      { source: "/velorix", destination: "/velorix/index.html", permanent: false },
      { source: "/velorix/", destination: "/velorix/index.html", permanent: false },
      { source: "/madame-bourguiba", destination: "/madame-bourguiba/index.html", permanent: false },
      { source: "/madame-bourguiba/", destination: "/madame-bourguiba/index.html", permanent: false },
    ];
  },
  async rewrites() {
    return gallerySlugs.map((slug) => ({
      source: `/${slug}`,
      destination: `/${slug}/index.html`,
    }));
  },
  async headers() {
    return [
      {
        // everything except the two galleries and the BIF, VÉLORIX and Madame Bourguiba concepts
        source: "/((?!fakhfakh|artiste|bif/|velorix/|madame-bourguiba/).*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          {
            key: "Content-Security-Policy",
            value: `default-src 'self'; img-src 'self' data: https:; media-src 'self'; style-src 'self' 'unsafe-inline'; ${scriptSrc}; connect-src 'self' https:; frame-ancestors 'none'; base-uri 'self'; form-action 'self';`,
          },
        ],
      },
      ...gallerySlugs.flatMap((slug) => [
        { source: `/${slug}/:path*`, headers: galleryHeaders },
        { source: `/${slug}`, headers: galleryHeaders },
      ]),
      { source: "/bif/:path*", headers: bifHeaders },
      { source: "/velorix/:path*", headers: velorixHeaders },
      { source: "/madame-bourguiba/:path*", headers: bourguibaHeaders },
    ];
  },
};

export default nextConfig;
