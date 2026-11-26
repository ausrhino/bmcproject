"use client";

import * as React from "react";
import { cva } from "class-variance-authority";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { capabilityNavigation } from "@/data/capabilities";
import { navigation } from "@/data/site";
import { cn } from "@/lib/utils";

const navigationMenuTriggerStyle = cva(
  "group inline-flex h-9 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-[color,box-shadow] outline-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 data-[state=open]:bg-accent/50 data-[state=open]:text-accent-foreground data-[state=open]:hover:bg-accent data-[state=open]:focus:bg-accent"
);

type NavItem = {
  title: string;
  href: string;
  description?: string;
};

function DropdownListItem({
  title,
  href,
  description,
}: NavItem) {
  return (
    <li>
      <Link
        href={href}
        className="block select-none rounded-md p-3 leading-none no-underline outline-none transition-all duration-300 ease-in-out hover:bg-accent hover:text-accent-foreground focus:bg-accent"
      >
        <p className="font-display text-sm font-semibold leading-none">
          {title}
        </p>
        {description ? (
          <p className="mt-1.5 line-clamp-2 text-xs leading-snug text-muted-foreground">
            {description}
          </p>
        ) : null}
      </Link>
    </li>
  );
}

export function SiteHeader() {
  const [open, setOpen] = React.useState(false);
  const [desktopMenu, setDesktopMenu] = React.useState<string | null>(null);
  const closeMenuTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const pathname = usePathname();

  const closeDesktopMenu = React.useCallback(() => {
    if (closeMenuTimeoutRef.current) {
      clearTimeout(closeMenuTimeoutRef.current);
      closeMenuTimeoutRef.current = null;
    }
    setDesktopMenu(null);
  }, []);

  const scheduleDesktopMenuClose = React.useCallback(() => {
    if (closeMenuTimeoutRef.current) {
      clearTimeout(closeMenuTimeoutRef.current);
    }

    closeMenuTimeoutRef.current = setTimeout(() => {
      setDesktopMenu(null);
      closeMenuTimeoutRef.current = null;
    }, 120);
  }, []);

  const openDesktopMenu = React.useCallback((menu: string) => {
    if (closeMenuTimeoutRef.current) {
      clearTimeout(closeMenuTimeoutRef.current);
      closeMenuTimeoutRef.current = null;
    }
    setDesktopMenu(menu);
  }, []);

  const handleDesktopBlur = React.useCallback(
    (event: React.FocusEvent<HTMLDivElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget)) {
        closeDesktopMenu();
      }
    },
    [closeDesktopMenu]
  );

  React.useEffect(() => {
    return () => {
      if (closeMenuTimeoutRef.current) {
        clearTimeout(closeMenuTimeoutRef.current);
      }
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center transition-all duration-300 ease-in-out hover:opacity-80"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/brand/logos/bmc-group-logo-primary.png"
            alt="BMC Group — A Monadelphous Business"
            width={2582}
            height={1378}
            className="h-9 w-auto"
          />
        </Link>

        <nav aria-label="Primary" className="hidden lg:flex lg:items-center lg:gap-1">
          <Link
            href="/"
            aria-current={pathname === "/" ? "page" : undefined}
            className={cn(navigationMenuTriggerStyle(), "bg-transparent")}
          >
            Home
          </Link>
          <div
            className="relative"
            onMouseEnter={() => openDesktopMenu("capabilities")}
            onMouseLeave={scheduleDesktopMenuClose}
            onBlur={handleDesktopBlur}
          >
            <button
              type="button"
              className={cn(navigationMenuTriggerStyle(), "bg-transparent")}
              aria-expanded={desktopMenu === "capabilities"}
              aria-controls="desktop-menu-capabilities"
              onFocus={() => openDesktopMenu("capabilities")}
            >
              Capabilities
            </button>
            {desktopMenu === "capabilities" ? (
              <div
                id="desktop-menu-capabilities"
                className="absolute left-0 top-full w-[480px] pt-1.5"
              >
                <div className="rounded-md border bg-popover p-2 text-popover-foreground shadow">
                  <ul className="grid gap-1 md:grid-cols-2">
                    {capabilityNavigation.map((item) => (
                      <DropdownListItem
                        key={item.href}
                        {...item}
                      />
                    ))}
                  </ul>
                </div>
              </div>
            ) : null}
          </div>

          <div
            className="relative"
            onMouseEnter={() => openDesktopMenu("company")}
            onMouseLeave={scheduleDesktopMenuClose}
            onBlur={handleDesktopBlur}
          >
            <button
              type="button"
              className={cn(navigationMenuTriggerStyle(), "bg-transparent")}
              aria-expanded={desktopMenu === "company"}
              aria-controls="desktop-menu-company"
              onFocus={() => openDesktopMenu("company")}
            >
              Company
            </button>
            {desktopMenu === "company" ? (
              <div
                id="desktop-menu-company"
                className="absolute left-0 top-full w-[440px] pt-1.5"
              >
                <div className="rounded-md border bg-popover p-2 text-popover-foreground shadow">
                  <ul className="grid gap-1 md:grid-cols-2">
                    {navigation.company.map((item) => (
                      <DropdownListItem key={item.href} {...item} />
                    ))}
                  </ul>
                </div>
              </div>
            ) : null}
          </div>

          {navigation.primary.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              className={cn(navigationMenuTriggerStyle(), "bg-transparent")}
            >
              {item.title}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Button
            asChild
            className="hidden transition-all duration-300 ease-in-out hover:opacity-90 sm:inline-flex"
          >
            <Link href="/contact/">
              Contact us
              <ArrowRight />
            </Link>
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild className="lg:hidden">
              <Button
                variant="outline"
                size="icon"
                aria-label="Open menu"
                aria-controls="mobile-navigation"
                aria-expanded={open}
              >
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80 overflow-y-auto">
              <SheetHeader>
                <SheetTitle className="text-left font-mono text-xs uppercase tracking-[0.28em] text-primary">
                  Menu
                </SheetTitle>
              </SheetHeader>
              <nav
                id="mobile-navigation"
                aria-label="Mobile navigation"
                className="flex flex-col gap-1 px-4 pb-8"
              >
                <Link
                  href="/"
                  onClick={() => setOpen(false)}
                  aria-current={pathname === "/" ? "page" : undefined}
                  className="rounded-md px-3 py-2 font-display text-sm font-semibold transition-all duration-300 ease-in-out hover:bg-accent"
                >
                  Home
                </Link>
                <Separator className="my-2 lg:hidden" />
                <p className="px-3 pb-1 pt-2 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground">
                  Capabilities
                </p>
                {capabilityNavigation.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className="rounded-md px-3 py-2 font-display text-sm font-semibold transition-all duration-300 ease-in-out hover:bg-accent"
                  >
                    {item.title}
                  </Link>
                ))}
                <Separator className="my-3" />
                <p className="px-3 pb-1 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground">
                  Company
                </p>
                {[...navigation.company, ...navigation.primary].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className="rounded-md px-3 py-2 font-display text-sm font-semibold transition-all duration-300 ease-in-out hover:bg-accent"
                  >
                    {item.title}
                  </Link>
                ))}
                <Separator className="my-3" />
                <Button asChild className="mt-1">
                  <Link href="/contact/" onClick={() => setOpen(false)}>
                    Contact us
                    <ArrowRight />
                  </Link>
                </Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
