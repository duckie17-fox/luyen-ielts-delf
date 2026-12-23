import type { NextConfig } from "next";

// Mọi trang đều đọc dữ liệu riêng của người đăng nhập, nên không dùng Cache Components.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Bài học, đáp án và lời thoại đọc từ file lúc mở trang, nên phải đi kèm bản triển khai.
  outputFileTracingIncludes: { "/**": ["./content/**/*.md", "./content/**/*.json"] },
  async headers() {
    return [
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
