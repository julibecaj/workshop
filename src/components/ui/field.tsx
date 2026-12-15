import type { ComponentPropsWithRef } from "react";

const fieldClass =
  "w-full rounded-control border border-control-border bg-surface px-3 py-2 text-body-md text-foreground placeholder:text-muted-foreground enabled:not-aria-invalid:hover:border-foreground aria-invalid:border-danger disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground";

export function Input({ className = "", ...props }: ComponentPropsWithRef<"input">) {
  return <input {...props} className={`${fieldClass} min-h-10 ${className}`} />;
}

export function Textarea({ className = "", rows = 4, ...props }: ComponentPropsWithRef<"textarea">) {
  return <textarea {...props} rows={rows} className={`${fieldClass} block resize-y ${className}`} />;
}

export function Label({ className = "", ...props }: ComponentPropsWithRef<"label">) {
  return <label {...props} className={`text-body-sm font-semibold ${className}`} />;
}
