import type { NextConfig } from "next";

// Mọi trang đều đọc dữ liệu riêng của người đăng nhập, nên không dùng Cache Components.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Bài học, đáp án và lời thoại đọc từ file lúc mở trang, nên phải đi kèm bản triển khai.
  outputFileTracingIncludes: { "/**": ["./content/**/*.md", "./content/**/*.json"] },
  async headers() {
    return [
      // Tên file câu đọc lấy từ nội dung câu nên không bao giờ đổi; băng của đề có thể được làm lại.
      { source: "/audio/say/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/audio/:file", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
};

export default nextConfig;
