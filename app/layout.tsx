import type { Metadata } from "next";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "心晴小窝",
  description: "一个面向员工的私密 AI 陪伴空间原型。"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
