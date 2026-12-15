import Link from "next/link";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";
import { AuthForm } from "./auth-form";
import type { AuthKind } from "./auth-fields";
import "./auth.css";

type AuthScreenProps = {
  kind: AuthKind;
  simulateError: boolean;
  expired?: boolean;
};

export function AuthScreen({ kind, simulateError, expired = false }: AuthScreenProps) {
  return (
    <div className="auth-screen" data-kind={kind}>
      <div className="auth-tools">
        <Link href="/workshops">Back to Explore</Link>
        <ThemeSwitcher />
      </div>
      <AuthForm key={`${kind}-${simulateError}-${expired}`} kind={kind} simulateError={simulateError} expired={expired} />
      <Link href="/workshops" className="auth-back">Back to Explore</Link>
      {kind === "login" && (
        <p className="auth-guest">
          <span className="lg:hidden">You can discover workshops without an account.</span>
          <span className="hidden lg:inline">Discover workshops without an account, too.</span>
        </p>
      )}
    </div>
  );
}
