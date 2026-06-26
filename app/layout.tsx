import type { Metadata } from 'next'
import { Playfair_Display, Inter, Courier_Prime } from 'next/font/google'
import { Providers } from '@/components/marquee/providers'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

const courierPrime = Courier_Prime({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-courier',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Marquee',
  description: 'Stories, Staged.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${playfair.variable} ${courierPrime.variable}`}
    >
      <body className="antialiased h-full">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
