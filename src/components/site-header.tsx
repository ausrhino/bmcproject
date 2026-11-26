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
import {
  closeMenu,
  openMenu,
  shouldOpenOnFocus,
  toggleMenu,
  type MenuState,
} from "@/lib/desktop-menu";
import { cn } from "@/lib/utils";

const navigationMenuTriggerStyle = cva(
  "group inline-flex h-9 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-[color,box-shadow] outline-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 data-[state=open]:bg-accent/50 data-[state=open]:text-accent-foreground data-[state=open]:hover:bg-accent data-[state=open]:focus:bg-accent"
);

type NavItem = {
  title: string;
  href: string;
  description?: string;
};

type DesktopMenuKey = "capabilities" | "company";

/** Grace period so a pointer crossing the panel's top padding keeps it open. */
const MENU_CLOSE_DELAY_MS = 120;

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

type DesktopMenuProps = {
  menuKey: DesktopMenuKey;
  label: string;
  panelWidthClass: string;
  menuState: MenuState<DesktopMenuKey>;
  setMenuState: React.Dispatch<
    React.SetStateAction<MenuState<DesktopMenuKey>>
  >;
  children: React.ReactNode;
};

/**
 * One desktop disclosure: trigger plus panel, with its own refs, hover close
 * timer and Escape handling. Openness itself belongs to the parent's shared
 * state so only one menu can be open at a time.
 */
function DesktopMenu({
  menuKey,
  label,
  panelWidthClass,
  menuState,
  setMenuState,
  children,
}: DesktopMenuProps) {
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const wrapperRef = React.useRef<HTMLDivElement | null>(null);
  const closeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  // Set when Escape returns focus programmatically, so that focus does not
  // immediately reopen the menu it just closed.
  const suppressFocusOpenRef = React.useRef(false);

  const isOpen = menuState.open === menuKey;
  const panelId = `desktop-menu-${menuKey}`;

  const clearCloseTimer = React.useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    return clearCloseTimer;
  }, [clearCloseTimer]);

  const handlePointerEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    // Touch synthesises a pointer enter before the tap's click; ignoring it
    // keeps the first tap opening the menu instead of toggling it shut.
    if (event.pointerType === "touch") return;
    clearCloseTimer();
    setMenuState((current) =>
      current.open === menuKey ? current : openMenu(current, menuKey, "hover")
    );
  };

  const handlePointerLeave = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      setMenuState((current) => {
        // A click-opened menu stays put until it is clicked again, Escape is
        // pressed, or focus leaves.
        if (current.open === menuKey && current.openedBy === "click") {
          return current;
        }
        return closeMenu(current, menuKey);
      });
    }, MENU_CLOSE_DELAY_MS);
  };

  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    clearCloseTimer();
    setMenuState((current) => closeMenu(current, menuKey));
  };

  const handleClick = () => {
    clearCloseTimer();
    setMenuState((current) => toggleMenu(current, menuKey));
  };

  const handleFocus = (event: React.FocusEvent<HTMLButtonElement>) => {
    const suppressed = suppressFocusOpenRef.current;
    suppressFocusOpenRef.current = false;
    if (
      !shouldOpenOnFocus({
        focusVisible: event.currentTarget.matches(":focus-visible"),
        suppressed,
      })
    ) {
      return;
    }
    clearCloseTimer();
    setMenuState((current) =>
      current.open === menuKey ? current : openMenu(current, menuKey, "focus")
    );
  };

  React.useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const trigger = triggerRef.current;
      const wrapper = wrapperRef.current;
      const active = document.activeElement;
      const focusInside =
        !!active && (active === trigger || !!wrapper?.contains(active));

      setMenuState((current) => closeMenu(current, menuKey));

      // Only pull focus back when it was in this menu. A hover-opened menu with
      // focus elsewhere on the page just closes.
      if (focusInside) {
        suppressFocusOpenRef.current = true;
        trigger?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      // Clear a suppression that no focus change consumed, so the trigger can
      // never be left permanently refusing keyboard focus.
      suppressFocusOpenRef.current = false;
    };
  }, [isOpen, menuKey, setMenuState]);

  return (
    <div
      ref={wrapperRef}
      className="relative"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onBlur={handleBlur}
    >
      <button
        ref={triggerRef}
        type="button"
        className={cn(navigationMenuTriggerStyle(), "bg-transparent")}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={handleClick}
        onFocus={handleFocus}
      >
        {label}
      </button>
      {isOpen ? (
        <div
          id={panelId}
          className={cn(
            "absolute left-0 top-full max-w-[calc(100vw-2rem)] pt-1.5",
            panelWidthClass
          )}
        >
          <div className="max-h-[calc(100vh-5rem)] overflow-y-auto rounded-md border bg-popover p-2 text-popover-foreground shadow">
            <ul className="grid gap-1 md:grid-cols-2">{children}</ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function SiteHeader() {
  const [open, setOpen] = React.useState(false);
  const [menuState, setMenuState] = React.useState<MenuState<DesktopMenuKey>>({
    open: null,
    openedBy: null,
  });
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

        <nav aria-label="Primary" className="hidden lg:flex lg:items-center lg:gap-1">
          <Link
            href="/"
            aria-current={pathname === "/" ? "page" : undefined}
            className={cn(navigationMenuTriggerStyle(), "bg-transparent")}
          >
            Home
          </Link>

          <DesktopMenu
            menuKey="capabilities"
            label="Capabilities"
            panelWidthClass="w-[480px]"
            menuState={menuState}
            setMenuState={setMenuState}
          >
            {capabilityNavigation.map((item) => (
              <DropdownListItem key={item.href} {...item} />
            ))}
          </DesktopMenu>

          <DesktopMenu
            menuKey="company"
            label="Company"
            panelWidthClass="w-[440px]"
            menuState={menuState}
            setMenuState={setMenuState}
          >
            {navigation.company.map((item) => (
              <DropdownListItem key={item.href} {...item} />
            ))}
          </DesktopMenu>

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
