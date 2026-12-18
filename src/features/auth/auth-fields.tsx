import { useState } from "react";
import { Input, isValidEmail, Label } from "@/components/ui/field";

export type AuthKind = "login" | "register" | "forgot" | "reset";
export type FieldErrors = Partial<Record<"fullName" | "email" | "password" | "confirmation" | "terms", string>>;
const minimumLength = 12;

// Read only the current form. Values are never copied to component state or sent to a server.
export function validate(form: HTMLFormElement, kind: AuthKind) {
  const errors: FieldErrors = {};
  const input = (id: keyof FieldErrors) => form.elements.namedItem(id) as HTMLInputElement;
  if (kind === "register" && !input("fullName").value.trim()) errors.fullName = "Enter your name.";
  if (kind !== "reset") {
    const email = input("email");
    if (!email.value.trim()) errors.email = "Enter your email address.";
    else if (!email.validity.valid || !isValidEmail(email.value)) {
      errors.email = "Enter a valid email address.";
    }
  }
  if (kind !== "forgot") {
    const password = input("password").value;
    if (!password) errors.password = "Enter a password.";
    else if (kind !== "login" && Array.from(password).length < minimumLength) {
      errors.password = `Use at least ${minimumLength} characters.`;
    }
    if (kind !== "login") {
      const confirmation = input("confirmation").value;
      if (!confirmation) errors.confirmation = "Confirm your password.";
      else if (confirmation !== password) errors.confirmation = "The passwords don’t match.";
    }
  }
  if (kind === "register" && !input("terms").checked) {
    errors.terms = "Agree to the Terms and Privacy Policy to continue.";
  }
  return errors;
}

type FieldProps = {
  id: Exclude<keyof FieldErrors, "terms"> | "current";
  label: string;
  placeholder: string;
  autoComplete: string;
  error?: string;
};

export function AuthField({ id, label, placeholder, autoComplete, error }: FieldProps) {
  const [visible, setVisible] = useState(false);
  const password = id === "current" || id === "password" || id === "confirmation";
  const requirements = id === "password" && autoComplete === "new-password";
  const description = [requirements && "password-help", error && id + "-error"].filter(Boolean).join(" ");
  return (
    <div className="auth-field">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={password && !visible ? "password" : id === "email" ? "email" : "text"}
          autoComplete={autoComplete}
          autoCapitalize={password ? "none" : undefined}
          spellCheck={password ? false : undefined}
          placeholder={placeholder}
          required
          maxLength={id === "email" ? 254 : id === "fullName" ? 100 : undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={description || undefined}
          className={password ? "auth-password" : ""}
        />
        {password && (
          <button
            className="auth-toggle"
            type="button"
            aria-controls={id}
            aria-label={`${visible ? "Hide" : "Show"} ${id === "confirmation" ? "password confirmation" : label.toLowerCase()}`}
            onClick={() => setVisible(value => !value)}
          >
            {visible ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {requirements && (
        <p id="password-help" className="auth-hint">
          At least {minimumLength} characters. Spaces are welcome.
        </p>
      )}
      {error && <p className="auth-error" id={id + "-error"}>{error}</p>}
    </div>
  );
}
