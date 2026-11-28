import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // the career page was /map before it became the studio; old links keep working
  async redirects() {
    return [{ source: "/map", destination: "/studio", permanent: true }];
  },
};

export default nextConfig;
