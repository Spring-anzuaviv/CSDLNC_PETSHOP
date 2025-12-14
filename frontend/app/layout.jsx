import "./globals.css"
import { Geist, Geist_Mono } from "next/font/google"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata = {
  title: "Quản lý phòng khám thú cưng",
  description: "Hệ thống quản lý phòng khám thú cưng PetCare",
    generator: 'v0.app'
}

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
