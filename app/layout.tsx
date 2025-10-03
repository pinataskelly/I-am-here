import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { Toaster } from "@/components/ui/toaster"
import { Providers } from "./providers"
import "./globals.css"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Sistema de Asistencias",
  description: "Gestiona y registra asistencias de forma sencilla",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <Providers>
          <Suspense fallback={null}>
            {children}
            <Toaster />
          </Suspense>
        </Providers>
        <Analytics />
      </body>
    </html>
  )
}
