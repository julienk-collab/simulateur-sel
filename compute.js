import './globals.css'

export const metadata = {
  title: 'Simulateur BNC → SELARL / SELAS',
  description: 'Prévisionnel comptable et fiscal pour passage en SEL',
}

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  )
}
