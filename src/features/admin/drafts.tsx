"use client";

import { createContext, useContext, useEffect, useState, type Dispatch, type SetStateAction, type ReactNode } from "react";
import type { Listing, Message, Organizer, Report, User } from "./model";

type Records = {
  workshops: Listing[];
  organizers: Organizer[];
  users: User[];
  messages: Message[];
  reports: Report[];
};
const RecordsContext = createContext<[Records | null, Dispatch<SetStateAction<Records | null>>] | null>(null);

// Do not import the admin fixture graph into the public layout. Only edited
// previews need to retain records across client-side layout changes.
export function AdminMemory({ children }: { children: ReactNode }) {
  const records = useState<Records | null>(null);
  return (
    <RecordsContext value={records}>
      <AdminDrafts>{children}</AdminDrafts>
    </RecordsContext>
  );
}

export function useRecords(initial: Records) {
  const state = useContext(RecordsContext);
  if (!state) throw new Error("Missing admin memory provider");
  const [records, setRecords] = state;
  function update<K extends keyof Records>(key: K, change: (current: Records[K]) => Records[K]) {
    setRecords(current => {
      const data = current ?? initial;
      return { ...data, [key]: change(data[key]) };
    });
  }
  return { records: records ?? initial, update };
}

type Pending = Map<string, { listing: Listing; customSlug: boolean }>;
const DraftContext = createContext<[Pending, Dispatch<SetStateAction<Pending>>] | null>(null);

// Back/Forward can unmount the entire admin layout without firing beforeunload.
// Keystrokes update only draft consumers, independently of saved records.
function AdminDrafts({ children }: { children: ReactNode }) {
  const state = useState<Pending>(() => new Map());
  const dirty = state[0].size > 0;
  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) { event.preventDefault(); event.returnValue = true; }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  return <DraftContext value={state}>{children}</DraftContext>;
}

export function useDrafts() {
  const state = useContext(DraftContext);
  if (!state) throw new Error("Missing admin draft provider");
  const [pending, setPending] = state;
  function discard(id: string) {
    setPending(current => {
      const next = new Map(current);
      next.delete(id);
      return next;
    });
  }
  return { pending, setPending, discard };
}
