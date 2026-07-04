"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { navigation } from "@/data/site";
import { cn } from "@/lib/utils";

function ListItem({
  title,
  href,
  children,
}: {
  title: string;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <li>
      <NavigationMenuLink asChild>
        <Link
          href={href}
          className="block select-none rounded-md p-3 leading-none no-underline outline-none transition-all duration-300 ease-in-out hover:bg-accent hover:text-accent-foreground focus:bg-accent"
        >
          <p className="font-display text-sm font-semibold leading-none">
            {title}
          </p>
          <p className="mt-1.5 line-clamp-2 text-xs leading-snug text-muted-foreground">
            {children}
          </p>
        </Link>
      </NavigationMenuLink>
    </li>
  );
}

export function SiteHeader() {
  const [open, setOpen] = React.useState(false);
  const pathname = usePathname();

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

        <NavigationMenu viewport={false} className="hidden lg:flex">
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger className="bg-transparent">
                Capabilities
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-[480px] gap-1 p-2 md:grid-cols-2">
                  {navigation.capabilities.map((item) => (
                    <ListItem key={item.href} title={item.title} href={item.href}>
                      {item.description}
                    </ListItem>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuTrigger className="bg-transparent">
                Company
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-[440px] gap-1 p-2 md:grid-cols-2">
                  {navigation.company.map((item) => (
                    <ListItem key={item.href} title={item.title} href={item.href}>
                      {item.description}
                    </ListItem>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            {navigation.primary.map((item) => (
              <NavigationMenuItem key={item.href}>
                <NavigationMenuLink
                  asChild
                  className={cn(navigationMenuTriggerStyle(), "bg-transparent")}
                >
                  <Link
                    href={item.href}
                    aria-current={pathname === item.href ? "page" : undefined}
                  >
                    {item.title}
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>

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
                <p className="px-3 pb-1 pt-2 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground">
                  Capabilities
                </p>
                {navigation.capabilities.map((item) => (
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
