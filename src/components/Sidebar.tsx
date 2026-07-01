"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  History, 
  PlusCircle, 
  BarChart3, 
  Plus 
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/" },
  { label: "Historik", icon: History, href: "/history" }, // Note: actual path might be different, adjusting to current structure
  { label: "Ny Session", icon: PlusCircle, href: "/new-session" },
  { label: "Analys", icon: BarChart3, href: "/analysis" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <nav className="h-screen w-64 fixed left-0 top-0 bg-surface border-r border-outline-variant z-50">
      <div className="flex flex-col h-full py-6 px-4">
        {/* Header/Brand */}
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="w-10 h-10 rounded-lg bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-lg shrink-0">
            DH
          </div>
          <div>
            <h1 className="text-lg font-bold text-primary">DatalogHA</h1>
            <p className="text-[11px] font-semibold text-on-surface-variant">Clinical Portal</p>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md transition-all",
                  isActive 
                    ? "bg-secondary-container/30 text-primary font-bold scale-[0.98]" 
                    : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                )}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-sm">{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Bottom Action / CTA */}
        <div className="mt-auto pt-6">
          <Link href="/new-session">
            <Button className="w-full flex items-center justify-center gap-2 bg-primary text-on-primary py-2 px-4 rounded-md hover:bg-primary/90 transition-colors text-xs font-medium shadow-sm">
              <Plus className="w-4 h-4" />
              Start New Session
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  );
}
