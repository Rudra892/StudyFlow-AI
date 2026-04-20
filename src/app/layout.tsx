import type { Metadata } from "next";
import { Inter, Space_Mono } from "next/font/google";
import "./globals.css";
import { StudyProvider } from "@/context/StudyContext";
import { Sidebar } from "@/components/Sidebar";
import { Topbar } from "@/components/Topbar";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const spaceMono = Space_Mono({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "StudyFlow AI - Cognitive Load Manager",
  description: "AI-powered cognitive load manager and learning loop application.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${spaceMono.variable} antialiased text-white font-sans bg-black`}>
        {/* Abstract structural grid background (no gradients, purely structural) */}
        <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-0" 
             style={{ backgroundImage: 'linear-gradient(rgba(255, 255, 255, 1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 1) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        
        <StudyProvider>
          <div className="flex w-full h-screen overflow-hidden container mx-auto p-4 md:p-8 gap-6 z-10 relative">
            <Sidebar />
            <div className="flex flex-col flex-1 gap-6 min-w-0 h-full">
              <Topbar />
              <main className="flex-1 glass-panel overflow-y-auto p-6 md:p-10 hide-scrollbar relative">
                {children}
              </main>
            </div>
          </div>
        </StudyProvider>
      </body>
    </html>
  );
}
