import type { Metadata } from 'next'
import '@/styles/globals.css'
import { Toaster } from 'react-hot-toast'

export const metadata: Metadata = {
  title: 'MenuQR — Digital Menus & QR Ordering for Restaurants',
  description: 'Replace expensive POS systems with a $20/month QR ordering solution. No hardware required.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster
          position="bottom-center"
          toastOptions={{
            className: 'custom-toast',
            style: {
              background: '#1c1917',
              color: '#fafaf9',
              borderRadius: '10px',
              padding: '12px 16px',
            },
          }}
        />
      </body>
    </html>
  )
}
