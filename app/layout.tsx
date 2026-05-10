import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: '사주 기반 웰니스 루틴 체크리스트',
  description: '자기관리에 미친 카카오페이 PM이 만든 사주 기반 개운법 Wellness Routine 체크리스트. 제가 직접 쓰려고 만들었어요!',
  keywords: ['사주', '웰니스', '루틴', '체크리스트', '개운법', '명리학'],
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: '사주 웰니스',
  },
  openGraph: {
    title: '사주 기반 웰니스 루틴 체크리스트',
    description: '자기관리에 미친 카카오페이 PM이 만든 사주 기반 개운법 Wellness Routine 체크리스트',
    type: 'website',
    locale: 'ko_KR',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#FAF8F5',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body className={inter.className}>
        <main className="min-h-screen bg-background">
          {children}
        </main>
      </body>
    </html>
  )
}