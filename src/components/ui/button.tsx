import type { ComponentPropsWithRef, ReactNode } from "react";
import { LoaderCircle } from "lucide-react";

const variants = {
  primary:
    "border-action-border bg-action text-action-foreground enabled:hover:bg-action-hover enabled:active:bg-action-active",
  secondary:
    "border-control-border bg-surface text-foreground enabled:hover:bg-surface-hover enabled:active:bg-surface-active",
  ghost:
    "border-transparent bg-transparent text-foreground enabled:hover:bg-surface-hover enabled:active:bg-surface-active",
};

type ButtonProps = ComponentPropsWithRef<"button"> & {
  variant?: keyof typeof variants;
  loading?: boolean;
};

const baseClass =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-control border text-body-sm font-semibold disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground";

function LoadingIcon() {
  return <LoaderCircle aria-hidden="true" className="size-4 shrink-0 motion-safe:animate-spin" />;
}

export function Button({
  className = "",
  variant = "primary",
  type = "button",
  disabled,
  loading = false,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || props["aria-busy"]}
      className={`${baseClass} ${variants[variant]} px-4 py-2 data-[icon-only]:size-10 data-[icon-only]:shrink-0 data-[icon-only]:p-0 ${className}`}
    >
      {loading && <LoadingIcon />}
      {children}
    </button>
  );
}

type IconButtonProps = Omit<ButtonProps, "aria-label" | "children"> & {
  label: string;
  children: ReactNode;
};

export function IconButton({
  label,
  children,
  loading = false,
  variant = "secondary",
  ...props
}: IconButtonProps) {
  return (
    <Button
      {...props}
      aria-label={label}
      data-icon-only
      loading={loading}
      variant={variant}
    >
      {!loading && (
        <span aria-hidden="true" className="inline-flex [&>svg]:size-5">{children}</span>
      )}
    </Button>
  );
}
