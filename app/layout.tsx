import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "주신기업 외장재 미리보기",
  description: "건물 사진에 주신기업 외장재를 AI로 입혀보는 시뮬레이터",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
