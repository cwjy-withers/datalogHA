import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider"
import { Sidebar } from "@/components/Sidebar";
import { Search, Bell, HelpCircle } from "lucide-react";
import { ModeToggle } from "@/components/mode-toggle";

const inter = Inter({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DatalogHA - Clinical Portal",
  description: "Datalogging and session history for hearing aid clinical data",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sv" suppressHydrationWarning>
      <body
        className={`${inter.className} bg-background text-on-surface antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <div className="flex min-h-screen">
            <Sidebar />
            <div className="flex-1 ml-64 flex flex-col">
              {/* TopAppBar */}
              <header className="sticky top-0 right-0 z-40 bg-white shadow-sm border-b border-outline-variant h-16 px-8 flex justify-between items-center">
                {/* Left Side (Search) */}
                <div className="flex items-center gap-4 flex-1">
                  <div className="relative w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-outline w-5 h-5" />
                    <input 
                      className="w-full bg-surface-container-low border border-outline-variant rounded-md pl-10 pr-4 py-1.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" 
                      placeholder="Sök patient-ID eller namn..." 
                      type="text" 
                    />
                  </div>
                </div>
                
                {/* Right Side (Actions & Profile) */}
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-3">
                    <ModeToggle />
                    <button className="text-on-surface-variant hover:text-primary transition-colors relative">
                      <Bell className="w-5 h-5" />
                      <span className="absolute top-0 right-0 w-2 h-2 bg-error rounded-full"></span>
                    </button>
                    <button className="text-on-surface-variant hover:text-primary transition-colors">
                      <HelpCircle className="w-5 h-5" />
                    </button>
                  </div>
                  
                  {/* Profile (Placeholder for now) */}
                  <div className="flex items-center gap-3 pl-4 border-l border-outline-variant">
                    <div className="text-right hidden sm:block">
                      <p className="text-xs text-on-surface font-semibold">Kliniker</p>
                      <p className="text-[11px] text-on-surface-variant">Audiolog</p>
                    </div>
                    <div className="w-9 h-9 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center">
                      <span className="text-xs font-bold text-primary">KL</span>
                    </div>
                  </div>
                </div>
              </header>

              <main className="flex-1 p-8">
                {children}
              </main>
            </div>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
