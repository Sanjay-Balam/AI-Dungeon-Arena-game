import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { GameProvider } from '@/lib/providers/GameProvider'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'AI Dungeon Arena - Multiplayer AI Adventure',
  description: 'Real-time multiplayer dungeon crawler with AI-powered NPCs. Explore, battle, and interact in infinite AI-generated worlds.',
  keywords: ['AI', 'dungeon', 'multiplayer', 'game', 'adventure', 'RPG'],
  authors: [{ name: 'AI Dungeon Arena Team' }],
  openGraph: {
    title: 'AI Dungeon Arena',
    description: 'Multiplayer AI Adventure Game',
    type: 'website',
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} min-h-screen bg-slate-900 text-slate-100`}>
        <GameProvider>
          <main className="min-h-screen">
            {children}
          </main>
          <Toaster 
            position="top-right"
            toastOptions={{
              className: '!bg-slate-800 !text-slate-100 !border !border-slate-700',
              duration: 4000,
            }}
          />
        </GameProvider>
      </body>
    </html>
  )
}