"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/field";

const topics = {
  general: "General question",
  technical: "Technical support",
  partnership: "Partnership",
  other: "Other",
};

type Field = "name" | "email" | "topic" | "subject" | "message";
type Errors = Partial<Record<Field, string>>;

function validate(form: HTMLFormElement) {
  const data = new FormData(form);
  const read = (field: Field) => String(data.get(field) ?? "").trim();
  const errors: Errors = {};
  if (!read("name")) errors.name = "Enter your name.";
  else if (read("name").length > 100) errors.name = "Use 100 characters or fewer.";
  const email = form.querySelector<HTMLInputElement>("#contact-email");
  if (!email?.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(read("email"))) {
    errors.email = "Enter a valid email address.";
  } else if (read("email").length > 254) errors.email = "Use 254 characters or fewer.";
  if (!Object.hasOwn(topics, read("topic"))) errors.topic = "Choose a topic.";
  if (!read("subject")) errors.subject = "Enter a subject.";
  else if (read("subject").length > 150) errors.subject = "Use 150 characters or fewer.";
  if (read("message").length < 20 || read("message").length > 2000) {
    errors.message = "Write a message between 20 and 2,000 characters.";
  }
  return errors;
}

const subscribe = () => () => {};

export function ContactForm() {
  // Keep native submission disabled until the local preview handler is attached.
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "checking" | "complete">("idle");
  const checking = state === "checking";

  useEffect(() => {
    if (!checking) return;
    const timer = window.setTimeout(() => setState("complete"), 450);
    return () => window.clearTimeout(timer);
  }, [checking]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || checking) return;
    const form = event.currentTarget;
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    setState("checking");
  }

  function field(name: Field) {
    return {
      id: `contact-${name}`,
      name,
      required: true,
      "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
    };
  }

  function error(name: Field) {
    return errors[name] && <p id={`contact-${name}-error`} className="text-danger">{errors[name]}</p>;
  }

  return (
    <form className="contact-form" aria-label="Contact WORKSHOP" aria-describedby="contact-note" noValidate onSubmit={submit}
      onChange={(event) => {
        setState("idle");
        if (Object.keys(errors).length) setErrors(validate(event.currentTarget));
      }}>
      <fieldset disabled={!ready || checking}>
        <legend className="sr-only">All fields are required</legend>
        <div>
          <Label htmlFor="contact-name">Your name</Label>
          <Input {...field("name")} autoComplete="name" placeholder="Full name" maxLength={100} />
          {error("name")}
        </div>
        <div>
          <Label htmlFor="contact-email">Email address</Label>
          <Input {...field("email")} type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} />
          {error("email")}
        </div>
        <div>
          <Label htmlFor="contact-topic">What’s this about?</Label>
          <select {...field("topic")} className="public-field">
            {Object.entries(topics).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          {error("topic")}
        </div>
        <div>
          <Label htmlFor="contact-subject">Subject</Label>
          <Input {...field("subject")} maxLength={150} />
          {error("subject")}
        </div>
        <div>
          <Label htmlFor="contact-message">Message</Label>
          <Textarea {...field("message")} placeholder="Tell us a little about it…" minLength={20} maxLength={2000} />
          {error("message")}
        </div>
      </fieldset>
      <p id="contact-note" className="contact-note text-muted-foreground">
        Preview only. Nothing you enter will be sent or saved.
        <Link href="/privacy" className="block w-fit text-link underline underline-offset-4">Read our privacy policy.</Link>
      </p>
      <Button type="submit" disabled={!ready} loading={checking} className="public-action">
        {checking ? "Checking message…" : "Send message"}
        <ArrowUpRight aria-hidden="true" size={20} />
      </Button>
      <p role="status">
        {state === "complete" ? "Preview complete. No message was sent." : checking ? "Checking message…" : ""}
      </p>
    </form>
  );
}
