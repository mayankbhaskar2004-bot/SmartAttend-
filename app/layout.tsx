import type { Metadata } from "next";
import { AppContextProvider } from "../context/AppContext";
import { ToastProvider } from "../context/ToastContext";
import { MobileWrapper } from "../components/layout/MobileWrapper";
import "./globals.css";

export const metadata: Metadata = {
  title: "SmartAttend",
  description: "Automated Attendance Management",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <AppContextProvider>
          <ToastProvider>
            <MobileWrapper>
              {children}
            </MobileWrapper>
          </ToastProvider>
        </AppContextProvider>
      </body>
    </html>
  );
}
