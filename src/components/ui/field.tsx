import type { ComponentPropsWithRef } from "react";

// Use with type=email. Require a public domain and reject empty local-part segments.
export function isValidEmail(value: string) {
  const [local, domain, extra] = value.split("@");
  return value.length <= 254 && extra === undefined && !!domain && domain.includes(".") &&
    local.split(".").every(Boolean) && !/\s/.test(value) &&
    domain.split(".").every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label));
}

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
