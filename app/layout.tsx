import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { StoreProvider } from "@/lib/store"
import Navbar from "./components/Navbar"
import Footer from "./components/Footer"
import CartSidebar from "./components/CartSidebar"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "LOKI - Premium Streetwear for the Bold",
  description:
    "Discover LOKI's collection of premium streetwear. Signature tees and baggy sweatpants designed for the modern rebel.",
  keywords: "streetwear, fashion, clothing, tees, sweatpants, LOKI",
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <StoreProvider>
          <Navbar />
          {children}
          <Footer />
          <CartSidebar />
        </StoreProvider>
      </body>
    </html>
  )
}
