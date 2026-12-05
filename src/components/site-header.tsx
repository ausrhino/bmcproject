"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Photo } from "@/components/photo";
import { Button } from "@/components/ui/button";
import { ActionLink, NavLink, linkVariants } from "@/components/ui/link";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { brandLogos } from "@/data/brand";
import { contactAction } from "@/data/contact";
import {
  bar,
  capabilitiesMenu,
  column,
  companyMenu,
  type NavListPage,
} from "@/data/nav";
import {
  closeMenu,
  openMenu,
  shouldOpenOnFocus,
  toggleMenu,
  type MenuState,
} from "@/lib/desktop-menu";
import { DRAWER_ROW_CLASS, LOGO_CLASS } from "@/lib/shell-policy";
import { cn } from "@/lib/utils";

type DesktopMenuKey = "capabilities" | "company";

/** Grace period so a pointer crossing the panel's top padding keeps it open. */
const MENU_CLOSE_DELAY_MS = 120;

/**
 * A drawer row wraps rather than running under the sheet edge, and carries its
 * own padding as the tap target.
 *
 * The drawer runs on a condensed rhythm: 4px of padding above and below the
 * line, with 2px between rows, against 8px and 4px before. The row also steps
 * down from the bar's text-lg to text-base — 2px off the type, and with it a
 * 24px line instead of 28px — so a row stands 32px where it stood 48px. The
 * 17 rows take about 245px off the list, roughly a quarter. A wrapped entry
 * such as "Structural, Mechanical & Piping" keeps its own leading, so the rows
 * still read apart without a gap added on top. The section breaks — the
 * headings and their separators — stay at their old weight, since those are
 * the pause, not the rows.
 */
const MOBILE_NAV_ITEM_CLASS = DRAWER_ROW_CLASS;

function DropdownListItem({ label, href }: NavListPage) {
  return (
    <li>
      <ActionLink
        href={href}
        variant="card"
        className="select-none rounded-md p-3 hover:bg-accent"
      >
        <p className="text-base font-semibold leading-tight group-hover:text-link">
          {label}
        </p>
      </ActionLink>
    </li>
  );
}

type DesktopMenuProps = {
  menuKey: DesktopMenuKey;
  label: string;
  /**
   * The page the trigger opens. A menu with a page navigates on click; one
   * without it (a group of pages) keeps the click for opening and closing.
   */
  href?: string;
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
  href,
  panelWidthClass,
  menuState,
  setMenuState,
  children,
}: DesktopMenuProps) {
  const pathname = usePathname();
  const wrapperRef = React.useRef<HTMLDivElement | null>(null);
  const closeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  // Set when Escape returns focus programmatically, so that focus does not
  // immediately reopen the menu it just closed.
  const suppressFocusOpenRef = React.useRef(false);

  const isOpen = menuState.open === menuKey;
  const panelId = `desktop-menu-${menuKey}`;
  const triggerId = `${panelId}-trigger`;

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
    // A trigger that carries a page navigates to it, so the panel is closed
    // rather than toggled; the next hover or focus reopens it.
    setMenuState((current) =>
      href ? closeMenu(current, menuKey) : toggleMenu(current, menuKey)
    );
  };

  const handleFocus = (event: React.FocusEvent<HTMLElement>) => {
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
      const wrapper = wrapperRef.current;
      const active = document.activeElement;
      const focusInside = !!active && !!wrapper?.contains(active);

      setMenuState((current) => closeMenu(current, menuKey));

      // Only pull focus back when it was in this menu. A hover-opened menu with
      // focus elsewhere on the page just closes.
      if (focusInside) {
        suppressFocusOpenRef.current = true;
        document.getElementById(triggerId)?.focus();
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
      {href ? (
        <ActionLink
          id={triggerId}
          href={href}
          variant="nav"
          aria-expanded={isOpen}
          aria-controls={panelId}
          aria-current={pathname === href ? "page" : undefined}
          onClick={handleClick}
          onFocus={handleFocus}
        >
          {label}
        </ActionLink>
      ) : (
        <button
          id={triggerId}
          type="button"
          className={linkVariants({ variant: "nav" })}
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={handleClick}
          onFocus={handleFocus}
        >
          {label}
        </button>
      )}
      {isOpen ? (
        <div
          id={panelId}
          className={cn(
            "absolute left-0 top-full max-w-[calc(100vw-2rem)] pt-1.5",
            panelWidthClass
          )}
        >
          <div className="max-h-[calc(100vh-7rem)] overflow-y-auto rounded-md border bg-popover p-2 text-popover-foreground shadow">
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

  // A header that survives client-side navigation must not reappear on the new
  // page with the previous page's menu still expanded.
  React.useEffect(() => {
    setMenuState({ open: null, openedBy: null });
    setOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background">
      <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between gap-3 px-5 sm:h-24 sm:gap-6 sm:px-8">
        <ActionLink
          href="/"
          variant="plain"
          className="flex shrink-0 items-center"
        >
          <Photo
            asset={brandLogos.bmcPrimary}
            transform={false}
            eager
            className={LOGO_CLASS}
          />
        </ActionLink>

        <nav aria-label="Primary" className="hidden lg:flex lg:flex-nowrap lg:items-center lg:gap-1">
          {bar().map((item) =>
            item.kind === "menu" ? (
              <DesktopMenu
                key={item.menu}
                menuKey={item.menu}
                label={item.page.label}
                href={item.page.href}
                panelWidthClass={
                  item.menu === "capabilities" ? "w-[480px]" : "w-[440px]"
                }
                menuState={menuState}
                setMenuState={setMenuState}
              >
                {(item.menu === "capabilities"
                  ? capabilitiesMenu()
                  : companyMenu()
                ).map((page) => (
                  <DropdownListItem key={page.label} {...page} />
                ))}
              </DesktopMenu>
            ) : (
              <NavLink
                key={item.page.label}
                href={item.page.href}
                label={item.page.label}
              />
            )
          )}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <ActionLink
            href={contactAction("start").href}
            variant="primary"
            arrow
            className="px-3 sm:px-5"
          >
            Contact us
          </ActionLink>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild className="lg:hidden">
              <Button
                variant="secondary"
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
                <SheetTitle className="text-left text-xs font-medium text-link">
                  Menu
                </SheetTitle>
                <SheetDescription className="sr-only">
                  Site navigation
                </SheetDescription>
              </SheetHeader>
              <nav
                id="mobile-navigation"
                aria-label="Mobile navigation"
                className="flex flex-col gap-0.5 px-4 pb-8"
              >
                <NavLink
                  href="/"
                  label="Home"
                  onClick={() => setOpen(false)}
                  className={MOBILE_NAV_ITEM_CLASS}
                />
                <Separator className="my-2 lg:hidden" />
                <p className="px-3 pb-1 pt-2 text-xs font-medium text-muted-foreground">
                  Capabilities
                </p>
                {capabilitiesMenu().map((page) => (
                  <NavLink
                    key={page.label}
                    href={page.href}
                    label={page.label}
                    onClick={() => setOpen(false)}
                    className={MOBILE_NAV_ITEM_CLASS}
                  />
                ))}
                <Separator className="my-3" />
                <p className="px-3 pb-1 pt-2 text-xs font-medium text-muted-foreground">
                  Company
                </p>
                {column().map((page) => (
                  <NavLink
                    key={page.label}
                    href={page.href}
                    label={page.label}
                    onClick={() => setOpen(false)}
                    className={MOBILE_NAV_ITEM_CLASS}
                  />
                ))}
                <Separator className="my-3" />
                <ActionLink
                  href={contactAction("start").href}
                  variant="primary"
                  arrow
                  onClick={() => setOpen(false)}
                  className="mt-1"
                >
                  Contact us
                </ActionLink>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
