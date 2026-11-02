"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
  MobileHeaderProvider,
  useMobileHeader,
} from "@/lib/mobile-header-context";
import {
  Home,
  BookOpen,
  Star,
  ChefHat,
  Package,
  ShieldCheck,
  Menu,
  LogOut,
  User2,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Directory", icon: Home },
  { href: "/book-club", label: "Book Club", icon: BookOpen },
  { href: "/shared-items", label: "Shared Items", icon: Package },
  { href: "/recommendations", label: "Recommendations", icon: Star },
  { href: "/recipes", label: "Recipes", icon: ChefHat },
  { href: "/my-household", label: "My Household", icon: User2 },
];

function NavLink({
  href,
  label,
  icon: Icon,
  onClick,
}: {
  href: string;
  label: string;
  icon: React.ElementType;
  onClick?: () => void;
}) {
  const pathname = usePathname();
  const isActive = pathname === href;
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
        isActive
          ? "bg-primary text-primary-foreground"
          : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground",
      )}
    >
      <Icon className="w-4 h-4 shrink-0" />
      {label}
    </Link>
  );
}

function Sidebar({ onClose }: { onClose?: () => void }) {
  const { user, logout } = useAuth();
  return (
    <aside className="flex flex-col h-full bg-sidebar text-sidebar-foreground">
      {/* Brand */}
      <div className="p-5 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shrink-0">
            <Home className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <p className="font-semibold text-sidebar-foreground leading-tight">
              Rustic Lodge
            </p>
            <p className="text-xs text-sidebar-foreground/50 leading-tight">
              Neighborhood Directory
            </p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 flex flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.href} {...item} onClick={onClose} />
        ))}
        {user?.isAdmin && (
          <>
            <div className="mx-3 my-2 h-px bg-sidebar-border" />
            <NavLink
              href="/admin"
              label="Admin"
              icon={ShieldCheck}
              onClick={onClose}
            />
          </>
        )}
      </nav>

      {/* User */}
      {user && (
        <div className="p-3 border-t border-sidebar-border">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary shrink-0">
              {user.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate">
                {user.name}
              </p>
              <p className="text-xs text-sidebar-foreground/50 truncate">
                {user.email}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="w-7 h-7 text-sidebar-foreground/50 hover:text-sidebar-foreground hover:bg-sidebar-accent shrink-0"
              onClick={logout}
              aria-label="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      )}
    </aside>
  );
}

const MOBILE_TITLES: Record<string, string> = {
  "/": "Directory",
  "/shared-items": "Shared Items",
  "/recommendations": "Recommendations",
  "/recipes": "Recipes",
  "/book-club": "Book Club",
  "/my-household": "My Household",
  "/admin": "Admin",
};

function MobileTopBar({ mobileTitle }: { mobileTitle: string | undefined }) {
  const mobileHeader = useMobileHeader();
  const isSearchExpanded = mobileHeader?.isSearchExpanded ?? false;

  return (
    <div className="md:hidden sticky top-0 z-30 flex items-center gap-2 h-14 px-4 border-b border-border bg-background">
      <SheetTrigger asChild>
        <button
          className="w-9 h-9 -ml-1.5 rounded-xl flex items-center justify-center shrink-0 text-foreground hover:bg-muted transition-colors"
          aria-label="Open navigation"
        >
          <Menu className="w-5 h-5" />
        </button>
      </SheetTrigger>
      {mobileTitle && !isSearchExpanded && (
        <h1 className="text-base font-semibold text-foreground truncate mr-auto">
          {mobileTitle}
        </h1>
      )}
      {/* Page headers (SearchFilterHeader) portal their search/filter/action controls here */}
      <div
        ref={(el) => mobileHeader?.setContainer(el)}
        className={cn("flex items-center gap-1", isSearchExpanded && "flex-1")}
      />
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const mobileTitle = MOBILE_TITLES[pathname];

  return (
    <MobileHeaderProvider>
      <div className="flex h-screen bg-background overflow-hidden">
        {/* Desktop sidebar */}
        <div className="hidden md:flex w-60 shrink-0 flex-col border-r border-border">
          <Sidebar />
        </div>

        {/* Mobile sidebar */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent
            side="left"
            className="p-0 w-64 border-0"
            aria-describedby={undefined}
          >
            <Sidebar onClose={() => setMobileOpen(false)} />
          </SheetContent>

          {/* Main content */}
          <main className="flex-1 overflow-y-auto">
            <MobileTopBar mobileTitle={mobileTitle} />
            {children}
          </main>
        </Sheet>
      </div>
    </MobileHeaderProvider>
  );
}
