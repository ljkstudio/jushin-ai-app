/** @type {import('next').NextConfig} */
const nextConfig = {
  // 건물 사진 원본이 큰 경우가 많아 업로드 바디 제한을 넉넉히 잡는다.
  experimental: {
    serverActions: {
      bodySizeLimit: "20mb",
    },
  },
};

export default nextConfig;
