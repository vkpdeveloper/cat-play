import type { Metadata, Viewport } from 'next'
import { Baloo_2 } from 'next/font/google'
import type { ReactNode } from 'react'
import './globals.css'

const baloo = Baloo_2({ subsets: ['latin'], variable: '--font-baloo' })

export const metadata: Metadata = {
  title: 'Cat Play',
  description: '12 playful screen games for cats.',
}

export const viewport: Viewport = { themeColor: '#fff5e4' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={baloo.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
