import type { Metadata } from "next"
import "./globals.css"
import { AuthProvider } from "@/components/layout/AuthProvider"

export const metadata: Metadata = {
  title: "CougImmo — Gestion de patrimoine",
  description: "CRM de gestion immobilière multi-entités",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body className="font-sans bg-slate-50 text-slate-900 antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  )
}
