"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { AuthField, validate, type AuthKind, type FieldErrors } from "./auth-fields";
import { Feedback } from "./feedback";

const copy = {
  login: { title: "Welcome back.", intro: "Pick up where your curiosity left off.", action: "Log in" },
  register: { title: "Join WORKSHOP.", intro: "A place for your next chapter.", action: "Create account" },
  forgot: { title: "Forgot your password?", intro: "We’ll help you get back in.", action: "Send reset link" },
  reset: { title: "A fresh start.", intro: "Choose a new password for your account.", action: "Reset password" },
};

const subscribe = () => () => {};
type Phase = "idle" | "retry" | "loading" | "failing" | "error" | "success" | "expired";

type FormProps = { kind: AuthKind; simulateError: boolean; expired: boolean };

export function AuthForm({ kind, simulateError, expired }: FormProps) {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const [phase, setPhase] = useState<Phase>(expired ? "expired" : "idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [announcement, setAnnouncement] = useState("");
  const [googleNotice, setGoogleNotice] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const loading = phase === "loading" || phase === "failing";
  const { title, intro, action } = copy[kind];
  const login = kind === "login";
  const register = kind === "register";

  useEffect(() => {
    if (phase === "retry") form.current?.querySelector("input")?.focus();
    if (phase !== "loading" && phase !== "failing") return;
    const timer = window.setTimeout(() => setPhase(phase === "failing" ? "error" : "success"), 650);
    return () => window.clearTimeout(timer);
  }, [phase]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || loading) return;
    const fields = event.currentTarget;
    const next = validate(fields, kind);
    setGoogleNotice(false);
    setErrors(next);
    if (Object.keys(next).length) {
      setAnnouncement(Object.values(next)[0]);
      requestAnimationFrame(() => fields.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    // The preview retains only the result. The timer never receives form values.
    fields.reset();
    setPhase(simulateError && phase === "idle" ? "failing" : "loading");
  }

  if (phase === "error" || phase === "success" || phase === "expired") {
    return <Feedback state={phase} kind={kind} onRetry={() => setPhase("retry")} />;
  }

  return (
    <>
      <h1 className="public-display auth-title" id="auth-title">
        {kind === "forgot" ? (
          <><span className="lg:hidden">Need a reset?</span><span className="hidden lg:inline">{title}</span></>
        ) : title}
      </h1>
      <p className="auth-intro">
        {kind === "reset" ? <>Choose a new password<span className="hidden lg:inline"> for your account</span>.</> : intro}
      </p>
      <p className="auth-preview" id="auth-preview">Preview only. Use sample details.</p>

      {(login || register) && (
        <div className="auth-provider">
          <Button variant="secondary" disabled={!ready || loading} onClick={() => setGoogleNotice(true)}>
            Continue with Google
          </Button>
          <p role="status">{googleNotice && "Google sign-in is unavailable in this preview."}</p>
          <p className="auth-or">or</p>
        </div>
      )}

      <form
        ref={form}
        aria-labelledby="auth-title"
        aria-describedby="auth-preview"
        aria-busy={loading}
        method="dialog"
        noValidate
        onSubmit={submit}
        onChange={event => {
          setAnnouncement("");
          if (Object.keys(errors).length) setErrors(validate(event.currentTarget, kind));
        }}
      >
        <fieldset disabled={!ready || loading}>
          {register && <AuthField id="fullName" label="Your name" placeholder="Full name" autoComplete="name" error={errors.fullName} />}
          {kind !== "reset" && (
            <AuthField id="email" label="Email address" placeholder="you@example.com" autoComplete="email" error={errors.email} />
          )}
          {kind !== "forgot" && (
            <AuthField
              id="password"
              label={kind === "reset" ? "New password" : "Password"}
              placeholder={login ? "Enter your password" : register ? "Create a password" : "Enter a new password"}
              autoComplete={login ? "current-password" : "new-password"}
              error={errors.password}
            />
          )}
          {(register || kind === "reset") && (
            <AuthField
              id="confirmation"
              label={register ? "Confirm password" : "Confirm new password"}
              placeholder="Enter it again"
              autoComplete="new-password"
              error={errors.confirmation}
            />
          )}
          {register && (
            <div>
              <div className="auth-consent">
                <input id="terms" type="checkbox" required aria-invalid={Boolean(errors.terms)}
                  aria-labelledby="terms-copy" aria-describedby={errors.terms ? "terms-error" : undefined} />
                <span id="terms-copy">
                  <label htmlFor="terms">I agree to the </label><Link href="/terms">Terms</Link> and{" "}
                  <Link href="/privacy">Privacy Policy</Link>.
                </span>
              </div>
              {errors.terms && <p className="auth-error" id="terms-error">{errors.terms}</p>}
            </div>
          )}
        </fieldset>
        {login && <Link className="auth-forgot" href="/forgot-password">Forgot password?</Link>}
        <Button type="submit" loading={loading} disabled={!ready} className="auth-button">
          {loading ? "Checking details…" : action}
          {!loading && <ArrowUpRight size={20} aria-hidden="true" />}
        </Button>
      </form>
      <p className="sr-only" role="status">{loading ? "Checking details…" : announcement}</p>

      <div className="auth-alternate">
        {login && <Link href="/register">New here? Create an account</Link>}
        {register && <Link href="/login">Already have an account? Log in</Link>}
        {!login && !register && <Link href="/login">Back to log in</Link>}
      </div>
      {kind === "forgot" && (
        <aside className="auth-note">
          <h2 className="public-display"><span className="lg:hidden">Check your inbox</span><span className="hidden lg:inline">What happens next</span></h2>
          <p>If an account exists, a reset link would arrive by email. This preview sends no email.</p>
        </aside>
      )}
      {kind === "reset" && (
        <aside className="auth-note">
          <h2 className="public-display">Link expired?</h2>
          <Link href="/forgot-password">Request a new reset link</Link>
        </aside>
      )}
    </>
  );
}
