"use client";

import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { categories } from "@/features/discovery/workshops";

export type MemberProfile = {
  name: string;
  email: string;
  location: string;
  interests: (keyof typeof categories)[];
  avatar: File | null;
};

const sampleMember: MemberProfile = {
  name: "Jamie Doe",
  email: "jamie@example.com",
  location: "Tirana",
  interests: ["technology", "design"],
  avatar: null,
};

type MemberPreview = {
  profile: MemberProfile;
  setProfile: (next: MemberProfile) => void;
  logout: () => void;
};

const MemberContext = createContext<MemberPreview | null>(null);

export function useMember() {
  const member = useContext(MemberContext);
  if (!member) throw new Error("Missing member preview provider");
  return member;
}

// Only sample data for the mounted app. This context never represents a signed-in user.
export function MemberPreviewProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState(sampleMember);
  const confirmation = useRef<HTMLDialogElement>(null);
  const [complete, setComplete] = useState(false);

  function logout() {
    setComplete(false);
    confirmation.current?.showModal();
  }

  return (
    <MemberContext value={{ profile, setProfile, logout }}>
      {children}
      <dialog ref={confirmation} aria-labelledby="logout-title" aria-describedby="logout-notice"
        className="m-auto w-[min(28rem,92vw)] rounded-dialog bg-surface p-6 text-foreground backdrop:bg-black/60">
        <h2 id="logout-title" className="text-heading-2 font-bold">Log out preview</h2>
        <p id="logout-notice" className="my-5" aria-live="polite">
          {complete ? "Preview complete. No session was ended." : "Simulate logging out? There is no active session. Your sample data will stay here."}
        </p>
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={() => confirmation.current?.close()}>{complete ? "Close" : "Cancel"}</Button>
          {!complete && <Button onClick={() => {
            setComplete(true);
            confirmation.current?.querySelector("button")?.focus();
          }}>Preview logout</Button>}
        </div>
      </dialog>
    </MemberContext>
  );
}
