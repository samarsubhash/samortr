import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import {
  CatRunIcon,
  CatSitIcon,
  CatSnackIcon,
  SamortrMark,
} from "@/components/ui/SamortrIcons";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen px-5 py-6 md:px-10 md:py-10 flex flex-col">
      {/* Minimal header */}
      <header className="mx-auto w-full max-w-5xl flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="widget-card-ink flex h-9 w-9 items-center justify-center rounded-xl">
            <SamortrMark className="h-5 w-5" />
          </div>
          <span className="text-base font-bold tracking-tight">Samortr</span>
        </div>
        <ThemeToggle />
      </header>

      {/* Main split grid */}
      <main className="mx-auto my-auto w-full max-w-5xl py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left editorial bento showcase */}
        <section className="hidden lg:flex lg:col-span-5 flex-col gap-4">
          <div className="widget-card-ink p-8 flex flex-col justify-between gap-8 flex-1">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-70">
                Samortr
              </span>
              <CatSnackIcon className="h-8 w-8 opacity-90" />
            </div>

            <div className="space-y-3">
              <h2 className="text-3xl font-bold tracking-tight leading-[1.16]">
                A quiet space for notes, docs &amp; daily focus.
              </h2>
              <p className="text-sm leading-relaxed opacity-75">
                Organize ideas into nested pages, write without distraction, and keep
                tasks right beside your work.
              </p>
            </div>

            {/* Minimal ink-cat rhythm indicator */}
            <div className="flex items-center justify-between border-t border-current/20 pt-5">
              <div className="flex flex-col items-center gap-1">
                <CatRunIcon className="h-9 w-12" />
                <span className="font-mono text-[9px] uppercase tracking-widest opacity-70">
                  Capture
                </span>
              </div>
              <ArrowRight className="h-3.5 w-3.5 opacity-45" />
              <div className="flex flex-col items-center gap-1">
                <CatSitIcon className="h-9 w-11" round="md" />
                <span className="font-mono text-[9px] uppercase tracking-widest opacity-70">
                  Organize
                </span>
              </div>
              <ArrowRight className="h-3.5 w-3.5 opacity-45" />
              <div className="flex flex-col items-center gap-1">
                <CatSitIcon className="h-9 w-11" round="lg" />
                <span className="font-mono text-[9px] uppercase tracking-widest opacity-70">
                  Finish
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Right form card */}
        <section className="lg:col-span-7 widget-card p-7 sm:p-10 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto space-y-6">
            <div className="space-y-1.5">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{title}</h1>
              <p className="text-sm text-[var(--text-secondary)]">{subtitle}</p>
            </div>
            {children}
          </div>
        </section>
      </main>
    </div>
  );
}
