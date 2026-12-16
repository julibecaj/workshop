"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { useTheme } from "next-themes";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";
import { categories, locations } from "@/features/discovery/workshops";
import { ChangePassword, PrivacyActions } from "./account-dialogs";
import { Avatar } from "./avatar";
import { useMember, type MemberProfile } from "./member-preview";
import "./settings.css";

const subscribe = () => () => {};
const sections = { personal: "Personal information", interests: "Interests", account: "Account", appearance: "Appearance", privacy: "Privacy" };
const cities = [locations.tirana, locations.durres, locations.shkoder];

async function validAvatar(file: File) {
  if (file.size > 2 * 1024 * 1024) return false;
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const matches = (signature: number[], offset = 0) => signature.every((value, i) => bytes[i + offset] === value);
  const valid = (file.type === "image/jpeg" && matches([255, 216, 255])) ||
    (file.type === "image/png" && matches([137, 80, 78, 71, 13, 10, 26, 10])) ||
    (file.type === "image/webp" && matches([82, 73, 70, 70]) && matches([87, 69, 66, 80], 8));
  if (!valid) return false;
  const image = await createImageBitmap(file);
  const ok = image.width > 0 && image.height > 0;
  image.close();
  return ok;
}

export function Settings({ simulateError }: { simulateError: boolean }) {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const { profile, setProfile, logout } = useMember();
  const { theme, setTheme } = useTheme();
  const [draft, setDraft] = useState(profile);
  const [errors, setErrors] = useState<{ name?: string; email?: string; avatar?: string }>({});
  const [checking, setChecking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const attempted = useRef(false);
  const save = useRef<HTMLButtonElement>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function update(change: Partial<MemberProfile>) {
    setDraft(current => ({ ...current, ...change }));
    setMessage("");
    setFailed(false);
  }

  async function selectAvatar(file: File) {
    setChecking(true);
    const valid = await validAvatar(file).catch(() => false);
    setChecking(false);
    if (valid) update({ avatar: file });
    setErrors({ ...errors, avatar: valid ? undefined : "Choose a JPEG, PNG or WebP image up to 2 MB." });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || saving || checking) return;
    const form = event.currentTarget;
    const name = draft.name.trim();
    const email = draft.email.trim();
    const invalid = {
      name: !name ? "Enter your name." : undefined,
      email: !(form.elements.namedItem("member-email") as HTMLInputElement).validity.valid ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "Enter a valid email address." : undefined,
    };
    setErrors(invalid);
    setFailed(false);
    setMessage("");
    if (invalid.name || invalid.email) {
      requestAnimationFrame(() => document.getElementById(invalid.name ? "member-name" : "member-email")?.focus());
      return;
    }
    setSaving(true);
    timer.current = window.setTimeout(() => {
      setSaving(false);
      requestAnimationFrame(() => {
        if (document.activeElement === document.body) save.current?.focus({ preventScroll: true });
      });
      if (simulateError && !attempted.current) {
        attempted.current = true;
        setFailed(true);
        return;
      }
      const next = { ...draft, name, email };
      setDraft(next);
      setProfile(next);
      setMessage("Preview changes saved." + (email !== profile.email ? " An email change would require verification. No email was sent." : ""));
    }, 600);
  }

  return (
    <div className="member-settings">
      <nav aria-label="Settings sections">
        {Object.entries(sections).map(([id, title]) => <a key={id} href={"#" + id}>{title}</a>)}
      </nav>
      <fieldset disabled={!ready || saving || checking} aria-label="Edit profile">
        <form method="dialog" noValidate id="member-form" onSubmit={submit} autoComplete="off" aria-busy={saving}>
          <section id="personal">
            <div className="flex flex-wrap justify-between items-start gap-2">
              <h2 className="public-display">Personal information</h2>
              <label className="avatar-choice">
                Choose avatar
                <input type="file" accept="image/jpeg,image/png,image/webp"
                  aria-invalid={!!errors.avatar} aria-describedby={errors.avatar ? "avatar-error" : undefined}
                  onChange={event => {
                    const file = event.currentTarget.files?.[0];
                    event.currentTarget.value = "";
                    if (file) void selectAvatar(file);
                  }} />
              </label>
            </div>
            {checking && <p role="status">Checking image…</p>}
            {errors.avatar && <p id="avatar-error" role="alert">{errors.avatar}</p>}
            {draft.avatar && <div className="mt-4 flex flex-wrap items-center gap-4">
              <Avatar profile={draft} />
              <Button variant="secondary" onClick={() => {
                update({ avatar: null });
                setErrors({ ...errors, avatar: undefined });
              }}>Remove avatar</Button>
            </div>}
            <div className="settings-personal">
              <div>
                <Label htmlFor="member-name">Your name</Label>
                <Input id="member-name" value={draft.name} required maxLength={100} aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  onChange={event => {
                    update({ name: event.target.value });
                    setErrors({ ...errors, name: undefined });
                  }} />
                {errors.name && <p id="name-error" role="alert">{errors.name}</p>}
              </div>
              <div>
                <Label htmlFor="member-location">Location</Label>
                <select id="member-location" value={draft.location} onChange={event => update({ location: event.target.value })}>
                  <option value="">No location</option>
                  {cities.map(city => <option key={city} value={city}>{city}, Albania</option>)}
                </select>
              </div>
            </div>
          </section>
          <section id="interests">
            <h2 className="public-display">Interests</h2>
            <div className="settings-interests">
              {(Object.keys(categories) as (keyof typeof categories)[]).map(key => {
                const selected = draft.interests.includes(key);
                return (
                  <button key={key} type="button" aria-pressed={selected}
                    className={selected ? categories[key].color + " text-blueprint-ink" : "bg-surface"}
                    onClick={() => update({ interests: selected ? draft.interests.filter(id => id !== key) : [...draft.interests, key] })}>
                    {categories[key].label}{selected && <Check size={16} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </section>
        </form>
        <section id="account">
          <h2 className="public-display">Account</h2>
          <Label htmlFor="member-email">Email address</Label>
          <div className="settings-account">
            <div>
              <Input id="member-email" form="member-form" type="email" required maxLength={254} autoComplete="off"
                value={draft.email} aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined}
                onChange={event => {
                  update({ email: event.target.value });
                  setErrors({ ...errors, email: undefined });
                }} />
              {errors.email && <p id="email-error" role="alert">{errors.email}</p>}
            </div>
            <ChangePassword />
          </div>
        </section>
        <section id="appearance">
          <h2 className="public-display">Appearance</h2>
          <div className="settings-themes">
            {["Light", "Dark", "System"].map(label => {
              const value = label.toLowerCase();
              const active = ready && theme === value;
              return (
                <Button key={value} variant="secondary" aria-pressed={active} onClick={() => setTheme(value)}>
                  {label}{active && <span aria-hidden="true"> · Selected</span>}
                </Button>
              );
            })}
          </div>
        </section>
        <section id="privacy">
          <h2 className="public-display">Privacy &amp; account</h2>
          <p>This preview uses sample details only. Changes reset on reload.<br />Manage your information or preview account deletion.</p>
          <PrivacyActions logout={logout} />
        </section>
        <div className="settings-save">
          <Button ref={save} form="member-form" type="submit" loading={saving}>{saving ? "Saving…" : "Save changes"}</Button>
          <Button variant="ghost" onClick={() => {
            setDraft(profile);
            setErrors({});
            setFailed(false);
            setMessage("Changes discarded. Theme preferences apply immediately.");
          }}>Cancel</Button>
        </div>
        {failed && <p role="alert">Couldn’t save this preview. Try again.</p>}
        <p role="status">{saving ? "Saving preview changes…" : message}</p>
      </fieldset>
    </div>
  );
}
