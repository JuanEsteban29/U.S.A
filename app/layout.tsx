import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "./context/CartContext";
import { SearchProvider } from "./context/SearchContext";
import { FavoritesProvider } from "./context/FavoritesContext";
import { OrderProvider } from "./context/OrderContext";
import CartDrawer from "./components/CartDrawer";
import Toast from "./components/Toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LUXORA - Global Import",
  description: "Tienda online de productos importados de alta gama",
};

import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import Footer from "./components/Footer";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-gray-100 overflow-x-hidden">
        <ToastProvider>
          <AuthProvider>
            <CartProvider>
              <SearchProvider>
                <FavoritesProvider>
                  <OrderProvider>
                    {children}
                    <Footer />
                    <CartDrawer />
                    <Toast />
                  </OrderProvider>
                </FavoritesProvider>
              </SearchProvider>
            </CartProvider>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}