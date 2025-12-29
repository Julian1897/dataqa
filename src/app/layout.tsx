import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'DataAgent.ai - 智能数据分析平台',
  description: '基于AI的数据问答智能体系统，让数据分析变得简单',
  keywords: ['数据分析', 'AI', '商业智能', '数据可视化'],
  authors: [{ name: 'DataAgent.ai Team' }],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className={inter.className}>
        {children}
      </body>
    </html>
  );
}