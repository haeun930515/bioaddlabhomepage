import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 메타 태그를 본문보다 먼저 보낸다(스크립트를 실행하지 않는 크롤러도 title·description을 읽게)
  htmlLimitedBots: /.*/,
  // 리뉴얼로 없어진 옛 주소는 가장 가까운 새 페이지로 보낸다
  async redirects() {
    return [
      { source: "/service", destination: "/advertising", statusCode: 301 },
      { source: "/content", destination: "/works", statusCode: 301 },
    ];
  },
};

export default nextConfig;
