import React from 'react'
import './styles.css'

export const metadata = {
  description: 'A cosmic personality quiz powered by Next.js and Payload CMS.',
  title: 'Cosmic Animal Quiz',
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html lang="en">
      <body>
        <main>{children}</main>
      </body>
    </html>
  )
}
