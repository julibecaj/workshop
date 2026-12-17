"use client";

import { useRef, useState, type FormEvent } from "react";
import { Input, Label } from "@/components/ui/field";
import { Heading } from "@/features/admin/ui";

const stages = {
  setup: "Set up an authenticator",
  challenge: "Authenticator challenge",
  verified: "Verification preview complete",
  recovery: "Recover access",
};

export default function MfaPage() {
  const [stage, setStage] = useState<keyof typeof stages>("setup");
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);

  function show(next: keyof typeof stages) {
    setError("");
    setStage(next);
    requestAnimationFrame(() => heading.current?.focus());
  }

  function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const field = event.currentTarget.querySelector("input")!;
    const valid = field.value === "000000";
    event.currentTarget.reset();
    if (!valid) {
      setError("Use the six sample digits 000000.");
      field.focus();
      return;
    }
    show("verified");
  }

  return (
    <>
      <Heading title="Admin MFA" section="MFA" intro="Development preview. No identity checks, enrollment or permissions are active." />
      <section className="admin-panel admin-security">
        <h2 className="admin-display" tabIndex={-1} ref={heading}>{stages[stage]}</h2>
        {stage === "setup" && <>
          <p>Administrators would pair an authenticator app and verify a temporary code before managing WORKSHOP.</p>
          <p>This walkthrough skips pairing. It creates no QR code or secret.</p>
          <button className="admin-btn" onClick={() => show("challenge")}>Preview challenge</button>
        </>}
        {stage === "challenge" && <form method="dialog" noValidate onSubmit={verify} className="admin-form">
          <Label htmlFor="sample-code">Sample code</Label>
          <Input id="sample-code" inputMode="numeric" autoComplete="off" maxLength={6} required
            aria-invalid={!!error} aria-describedby={error ? "sample-help sample-error" : "sample-help"} />
          <p id="sample-help">Enter 000000 only. Never enter a real code.</p>
          {error && <p role="alert" id="sample-error">{error}</p>}
          <button type="submit" className="admin-btn">Verify sample code</button>
        </form>}
        {stage === "verified" && <p role="status">The sample code matched. No session was created and no access was granted.</p>}
        {stage === "recovery" && <>
          <p>A lost authenticator would require a separate identity and recovery review by an authorized operator.</p>
          <p>This preview cannot reset a factor, issue recovery credentials or send a request.</p>
          <button className="admin-btn" onClick={() => show("challenge")}>Return to challenge</button>
        </>}
        {(stage === "setup" || stage === "challenge") && <button className="admin-link"
          onClick={() => show("recovery")}>Lost your authenticator?</button>}
        {stage !== "setup" && <button className="admin-link" onClick={() => show("setup")}>Restart preview</button>}
      </section>
    </>
  );
}
