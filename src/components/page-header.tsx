import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

export function BackLink({ to = "/", children = "Cookbook home" }: { to?: "/" | "/contributors/"; children?: ReactNode }) {
  return (
    <Link to={to} className="mb-4 inline-flex min-h-12 items-center gap-2 font-semibold text-primary hover:text-primary-hover print:hidden">
      <ArrowLeft className="size-5" />
      {children}
    </Link>
  );
}

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-8 max-w-2xl">
      <h1 className="text-h1">{title}</h1>
      {children && <p className="mt-2 text-muted-foreground">{children}</p>}
    </div>
  );
}

export function EmptyState({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-surface-soft p-6 sm:p-8">
      <p className="text-muted-foreground">{children}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
