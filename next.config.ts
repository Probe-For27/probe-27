import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/workshops.html", destination: "/workshops", permanent: true },
      { source: "/events.html", destination: "/events", permanent: true },
      { source: "/gl.html", destination: "/gl", permanent: true },
      { source: "/guests.html", destination: "/gl", permanent: true },
      { source: "/guest-lectures.html", destination: "/gl", permanent: true },
      { source: "/schedule.html", destination: "/schedule", permanent: true },
      { source: "/stay.html", destination: "/stay", permanent: true },
      { source: "/shop.html", destination: "/shop", permanent: true },
      { source: "/about.html", destination: "/about", permanent: true },
      { source: "/team.html", destination: "/team", permanent: true },
      { source: "/sponsors.html", destination: "/sponsors", permanent: true },
      { source: "/map.html", destination: "/map", permanent: true },
      { source: "/faq.html", destination: "/faq", permanent: true },
      { source: "/login.html", destination: "/login", permanent: true },
      {
        source: "/certificate.html",
        destination: "/certificate",
        permanent: true,
      },
      { source: "/privacy.html", destination: "/privacy", permanent: true },
      {
        source: "/terms.html",
        destination: "/terms-and-conditions",
        permanent: true,
      },
      {
        source: "/terms-and-conditions.html",
        destination: "/terms-and-conditions",
        permanent: true,
      },
      {
        source: "/code-of-conduct.html",
        destination: "/code-of-conduct",
        permanent: true,
      },
      { source: "/register.html", destination: "/#register", permanent: true },
    ];
  },
};

export default nextConfig;
