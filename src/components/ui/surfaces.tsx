import type { ComponentPropsWithRef } from "react";

export function Card({ className = "", ...props }: ComponentPropsWithRef<"div">) {
  return <div {...props} className={`rounded-panel border border-border bg-surface p-6 text-foreground ${className}`} />;
}

type BadgeProps = ComponentPropsWithRef<"span"> & {
  variant?: "muted" | "accent";
};

const badgeStyles = {
  muted: "bg-muted text-foreground",
  accent: "bg-badge-accent text-badge-accent-foreground",
};

export function Badge({ className = "", variant = "muted", ...props }: BadgeProps) {
  return (
    <span
      {...props}
      className={`inline-flex items-center rounded-label px-2 py-1 text-caption font-semibold ${badgeStyles[variant]} ${className}`}
    />
  );
}

export function Separator({ className = "", ...props }: ComponentPropsWithRef<"hr">) {
  return <hr {...props} className={`border-0 border-t border-border ${className}`} />;
}

export function Skeleton({ className = "", ...props }: ComponentPropsWithRef<"div">) {
  return (
    <div
      {...props}
      aria-hidden="true"
      className={`rounded-label bg-skeleton motion-safe:animate-pulse ${className}`}
    />
  );
}
