// 파일 요약: 전체 애플리케이션의 최상위 레이아웃 구성 요소로, 폰트 적용, 메타데이터 설정, 글로벌 스타일 및 네비게이션/푸터 배치를 담당합니다.

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// 폰트 설정: Geist Sans 서체 로드 및 CSS 변수화
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// 폰트 설정: Geist Mono 서체 로드 및 CSS 변수화
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// 메타데이터: SEO 및 페이지 기본 정보를 정의하는 구조체
export const metadata: Metadata = {
  title: "Flying Studio",
  description: "Bespoke Tattoo Studio in Korea",
};

// 함수 요약: 애플리케이션의 모든 페이지를 감싸는 RootLayout 컴포넌트입니다.
// 역할: html, body 태그 구조를 렌더링하고 공통 헤더/푸터 컴포넌트를 배치합니다.
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      {/* 폰트 변수와 안티앨리어싱 클래스를 body 요소에 일괄 적용 */}
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
