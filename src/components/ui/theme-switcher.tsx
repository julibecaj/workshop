"use client";

import { useId, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { ChevronDown } from "lucide-react";
import { Label } from "./field";

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function ThemeSwitcher() {
  const id = useId();
  const { theme, setTheme } = useTheme();
  const ready = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  // Keep the server and initial hydration markup identical while the provider resolves storage.
  return (
    <div className="flex items-center gap-2">
      <Label htmlFor={id}>Theme</Label>
      <div className="relative">
        <select
          id={id}
          className="min-h-10 w-28 appearance-none rounded-control border border-control-border bg-surface py-2 ps-3 pe-8 text-body-sm text-foreground enabled:hover:bg-surface-hover enabled:active:bg-surface-active disabled:text-muted-foreground forced-colors:appearance-auto forced-colors:pe-3"
          disabled={!ready}
          value={ready ? (theme ?? "system") : ""}
          onChange={(event) => setTheme(event.currentTarget.value)}
        >
          {!ready && <option value="">Loading</option>}
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute inset-e-3 top-1/2 size-4 -translate-y-1/2 text-foreground forced-colors:hidden"
        />
      </div>
    </div>
  );
}
