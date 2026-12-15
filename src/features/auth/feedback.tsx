import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import type { AuthKind } from "./auth-fields";

const success = {
  login: {
    title: "Welcome back.",
    message: "Login preview complete. You’re still browsing as a guest.",
    action: "Explore workshops",
    href: "/workshops",
  },
  register: {
    title: "Check your inbox.",
    message: "In the live service, you’d confirm your email to finish joining. This preview created no account and sent no email.",
    action: "Back to log in",
    href: "/login",
  },
  forgot: {
    title: "Check your inbox.",
    message: "If an account exists, a reset link would arrive by email. Check your spam folder if it hasn’t arrived.",
    action: "Back to log in",
    href: "/login",
  },
  reset: {
    title: "You’re ready to go.",
    message: "Password reset preview complete. No password was changed.",
    action: "Log in",
    href: "/login",
  },
};

const errorTitles = {
  login: "Couldn’t log you in.",
  register: "Couldn’t create an account.",
  forgot: "Couldn’t request a link.",
  reset: "Couldn’t reset your password.",
};

type FeedbackProps = {
  kind: AuthKind;
  state: "error" | "success" | "expired";
  onRetry: () => void;
};

export function Feedback({ kind, state, onRetry }: FeedbackProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);

  const expired = state === "expired";
  const error = state === "error";
  const request = kind === "forgot" || kind === "register";
  const { title, message, action, href } = success[kind];
  const errorMessage = kind === "login"
    ? "The email and password don’t match. Check your details and try again."
    : "This is a simulated error. Try again to preview a successful submission.";

  return (
    <section className="auth-feedback" data-tone={expired || error ? "error" : request ? "info" : "success"}>
      <p className="public-eyebrow">Auth preview / {expired ? "Link expired" : error ? "Error" : request ? "Confirmation" : "Success"}</p>
      <h1 tabIndex={-1} ref={heading} className="public-display" aria-describedby="auth-message">
        {expired ? "Invalid or expired link." : error ? errorTitles[kind] : title}
      </h1>
      <p id="auth-message" className="auth-message" role={expired || error ? "alert" : "status"}>
        {expired ? "This reset link can’t be used. Request a new link to try again." : error ? errorMessage : message}
      </p>
      {error && kind === "login" && <p>Simulated error. Forgot your password? You can reset it below.</p>}
      {state === "success" && kind === "forgot" && (
        <p className="auth-note">Preview only. No email was sent.</p>
      )}
      <div className="auth-actions">
        {error && <Button className="auth-button" onClick={onRetry}>Try again</Button>}
        {error && kind === "login" && <Link href="/forgot-password">Reset password</Link>}
        {expired && <Link className="auth-button" href="/forgot-password">Request a new reset link</Link>}
        {state === "success" && (
          <>
            <Link className="auth-button" href={href}>
              {action}
              {kind === "reset" && <ArrowUpRight size={20} aria-hidden="true" />}
            </Link>
            {request && <button type="button" onClick={onRetry}>Use another email</button>}
          </>
        )}
      </div>
      {state === "success" && kind === "reset" && <p>Ready for your next workshop?</p>}
    </section>
  );
}
