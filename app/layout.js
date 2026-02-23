import './globals.css'
import { Toaster } from 'react-hot-toast'

export const metadata = {
  title: 'Inkwell - Where Ideas Take Flight',
  description: 'A minimalist blog platform for writers and content creators',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Toaster 
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#1A1A1A',
              color: '#F5F5F5',
              border: '1px solid #2D2D2D',
            },
          }}
        />
        {children}
      </body>
    </html>
  )
}
