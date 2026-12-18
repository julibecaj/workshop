"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { openDialog } from "@/components/ui/dialog";
import { Input, Label, Textarea } from "@/components/ui/field";

const reasons = [
  "Broken application link", "Incorrect date or location", "Incorrect pricing",
  "Cancelled or outdated workshop", "Misleading information", "Other",
];

export function DetailActions({ title }: { title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [manualUrl, setManualUrl] = useState("");
  const [status, setStatus] = useState("");

  async function share() {
    const url = window.location.origin + window.location.pathname;
    try {
      await navigator.clipboard.writeText(url);
      setManualUrl("");
      setStatus("Workshop link copied.");
    } catch {
      setManualUrl(url);
      setStatus("Copy the workshop link below.");
    }
  }

  return (
    <div className="mt-8 text-body-lg lg:mt-12">
      <div className="flex flex-wrap gap-x-10">
        <button type="button" className="public-text-link" onClick={share}>Share workshop</button>
        <button
          type="button"
          aria-haspopup="dialog"
          className="min-h-11 text-muted-foreground hover:underline"
          onClick={event => {
            setStatus("");
            setManualUrl("");
            openDialog(event.currentTarget, dialog.current);
          }}
        >
          Report an issue
        </button>
      </div>
      <p role="status">{status}</p>
      {manualUrl && (
        <Input aria-label="Workshop link" readOnly value={manualUrl} onFocus={event => event.target.select()} />
      )}
      <dialog
        ref={dialog}
        aria-labelledby="report-heading"
        aria-describedby="report-notice"
        className="m-auto w-[min(30rem,92vw)] rounded-dialog bg-surface p-6 text-foreground backdrop:bg-black/60"
        onClose={event => event.currentTarget.querySelector("form")?.reset()}
      >
        <h2 id="report-heading" className="public-display text-display-sm">Report an issue</h2>
        <p className="mt-3 font-bold">{title}</p>
        <p id="report-notice" className="my-4 text-body-md text-muted-foreground">
          Preview only. Your report won’t be sent or saved.
        </p>
        <form method="dialog" onSubmit={() => setStatus("Preview complete. No report was sent.")}>
          <Label htmlFor="reason">Reason</Label>
          <select className="public-field mt-1 mb-4" id="reason" required defaultValue="">
            <option value="" disabled>Select a reason</option>
            {reasons.map(reason => <option key={reason}>{reason}</option>)}
          </select>
          <Label htmlFor="report-description">Description (optional)</Label>
          <Textarea id="report-description" className="mt-1" maxLength={2000} />
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <Button variant="secondary" onClick={() => dialog.current?.close()}>Cancel</Button>
            <Button type="submit">Submit report</Button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
