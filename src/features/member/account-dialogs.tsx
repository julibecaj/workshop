import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";
import { AuthField, validate, type FieldErrors } from "@/features/auth/auth-fields";

export function ChangePassword() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [errors, setErrors] = useState<FieldErrors & { current?: string }>({});
  const [visible, setVisible] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [complete, setComplete] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const current = form.elements.namedItem("current") as HTMLInputElement;
    const next = validate(form, "reset");
    if (!next.password && current.value === (form.elements.namedItem("password") as HTMLInputElement).value) {
      next.password = "Choose a different password.";
    }
    if (!current.value || Object.keys(next).length) {
      setErrors({ ...next, current: current.value ? undefined : "Enter your current password." });
      requestAnimationFrame(() => form.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    form.reset();
    dialog.current?.close();
    setComplete(true);
  }

  return (
    <div>
      <Button variant="secondary" aria-haspopup="dialog" onClick={() => {
        setComplete(false);
        dialog.current?.showModal();
      }}>Change password</Button>
      <p role="status">{complete && "Preview complete. No password was changed."}</p>
      <dialog className="settings-dialog" ref={dialog} aria-labelledby="password-title"
        onClose={event => {
          event.currentTarget.querySelector("form")?.reset();
          setErrors({});
          setVisible(false);
          setAttempt(value => value + 1);
        }}>
        <h2 className="public-display" id="password-title">Change password</h2>
        <p>Use sample passwords. This preview checks the fields locally and makes no account changes.</p>
        <form key={attempt} method="dialog" noValidate onSubmit={submit}>
          <div>
            <Label htmlFor="current">Current password</Label>
            <div className="relative">
              <Input id="current" type={visible ? "text" : "password"} spellCheck={false} autoCapitalize="none"
                autoComplete="off" className="auth-password" required aria-invalid={!!errors.current}
                aria-describedby={errors.current ? "current-error" : undefined} />
              <button type="button" className="auth-toggle" aria-controls="current"
                aria-label={visible ? "Hide current password" : "Show current password"}
                onClick={() => setVisible(!visible)}>{visible ? "Hide" : "Show"}</button>
            </div>
            {errors.current && <p className="auth-error" id="current-error">{errors.current}</p>}
          </div>
          <AuthField id="password" label="New password" placeholder="New password" autoComplete="new-password" error={errors.password} />
          <AuthField id="confirmation" label="Confirm new password" placeholder="Enter it again" autoComplete="new-password" error={errors.confirmation} />
          <div className="flex flex-wrap gap-3">
            <Button type="submit">Update password</Button>
            <Button variant="secondary" onClick={() => dialog.current?.close()}>Cancel</Button>
          </div>
        </form>
      </dialog>
    </div>
  );
}

export function PrivacyActions({ logout }: { logout: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [message, setMessage] = useState("");
  return (
    <>
      <div className="settings-actions">
        <Button variant="secondary" onClick={() => setMessage("Preview only. No data request was sent.")}>Request my data</Button>
        <Button variant="secondary" className="settings-danger" aria-haspopup="dialog" onClick={() => {
          setMessage("");
          dialog.current?.showModal();
        }}>Delete account</Button>
        <Button variant="ghost" onClick={logout}>Log out</Button>
      </div>
      <p className="settings-disclosure">Account deletion requires a separate confirmation.</p>
      <p role="status">{message}</p>
      <dialog className="settings-dialog" ref={dialog} aria-labelledby="deletion-title">
        <h2 className="public-display" id="deletion-title">Delete account?</h2>
        <p>Deleting an account would remove your profile, interests and saved workshops. This is a preview. Nothing will be deleted.</p>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => dialog.current?.close()}>Cancel</Button>
          <Button variant="secondary" className="settings-danger" onClick={() => {
            dialog.current?.close();
            setMessage("Deletion preview complete. No account or data was deleted.");
          }}>Confirm deletion</Button>
        </div>
      </dialog>
    </>
  );
}
