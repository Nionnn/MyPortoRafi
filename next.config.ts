import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  serverExternalPackages: ["nodemailer","sharp"],
  async headers() {
    return [
      { source: "/:path*", headers: [
        {key:"X-Content-Type-Options",value:"nosniff"},
        {key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
        {key:"X-Frame-Options",value:"DENY"},
        {key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=(), payment=()"},
        ...(process.env.VERCEL==="1"?[{key:"Strict-Transport-Security",value:"max-age=31536000"}]:[]),
      ]},
      { source:"/certificates/:file(.+\\.pdf)",headers:[
        {key:"Content-Disposition",value:"attachment"},
        {key:"Content-Security-Policy",value:"default-src 'none'; sandbox"},
      ]},
    ];
  }
};
export default nextConfig;
