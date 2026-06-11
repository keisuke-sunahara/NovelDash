import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "NovelDash — Web小説の読者分析ダッシュボード",
  description:
    "Nコードを入れるだけで、ブックマーク・ポイント・感想数の推移を毎日自動記録。『小説家になろう』掲載作品の分析に対応。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <header className="site-header">
          <Link href="/" className="logo">
            NovelDash
          </Link>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          <p>『小説家になろう』掲載作品の分析に対応しています。</p>
          <p>
            <Link href="/privacy">プライバシーポリシー</Link>
          </p>
        </footer>
      </body>
    </html>
  );
}
