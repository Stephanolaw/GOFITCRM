"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { CurrencyProvider } from "@/components/currency/currency-provider";

export type NavItem = { href: string; label: string };

export function Shell({
  navItems,
  userName,
  roleLabel,
  roleInitial,
  children,
}: {
  navItems: NavItem[];
  userName: string;
  roleLabel: string;
  roleInitial: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <CurrencyProvider>
      <div className="flex min-h-screen bg-paper text-ink font-sans flex-col md:flex-row">
        {/* Desktop sidebar */}
        <div className="hidden md:flex w-[250px] shrink-0 bg-ink text-paper py-[34px] flex-col sticky top-0 h-screen">
          <Image
            src="/brand/gofit-logo.png"
            alt="GoFit Women"
            width={140}
            height={84}
            style={{ width: "auto", height: 84 }}
            className="self-center opacity-92 mb-[34px] invert"
          />
          <nav className="flex flex-col">
            {navItems.map((item, i) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3.5 px-7 py-3.5 font-sans text-[13px] tracking-[0.06em] transition-colors"
                  style={{
                    fontWeight: active ? 800 : 500,
                    color: active ? "#f7f7f5" : "#a3a39c",
                    borderLeft: `2px solid ${active ? "#c2472e" : "transparent"}`,
                  }}
                >
                  <span
                    className="text-[10px] tracking-[0.1em] w-[18px]"
                    style={{ color: active ? "#c2472e" : "#70706a" }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="flex-1" />
          <div
            className="mx-7 pt-[18px] flex items-center gap-3"
            style={{ borderTop: "1px solid rgba(247,247,245,0.14)" }}
          >
            <div className="w-9 h-9 rounded-full border border-accent text-accent-soft flex items-center justify-center text-[13px] font-extrabold">
              {roleInitial}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-bold truncate">{userName}</div>
              <div className="text-[10px] tracking-[0.1em] uppercase text-accent mt-0.5">{roleLabel}</div>
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="border-0 bg-transparent cursor-pointer p-0 mt-0.5 font-sans text-[11px] tracking-[0.1em] uppercase text-muted"
              >
                Выйти
              </button>
            </div>
          </div>
        </div>

        {/* Mobile top tabs */}
        <div className="flex md:hidden sticky top-0 z-20 bg-ink px-3.5 py-2.5 gap-1 overflow-x-auto items-center">
          <Image
            src="/brand/gofit-logo.png"
            alt="GoFit"
            width={80}
            height={34}
            style={{ width: "auto", height: 34 }}
            className="invert shrink-0 mr-1.5"
          />
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="border-0 cursor-pointer whitespace-nowrap px-3 py-2.5 bg-transparent font-sans text-xs tracking-[0.08em] font-bold"
                style={{
                  color: active ? "#f7f7f5" : "#82827a",
                  borderBottom: `2px solid ${active ? "#c2472e" : "transparent"}`,
                }}
              >
                {item.label}
              </Link>
            );
          })}
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="border-0 cursor-pointer whitespace-nowrap px-3 py-2.5 bg-transparent text-muted font-sans text-xs shrink-0"
          >
            Выйти
          </button>
        </div>

        <div className="flex-1 min-w-0 p-6 md:p-9 flex flex-col gap-6">{children}</div>
      </div>
    </CurrencyProvider>
  );
}
