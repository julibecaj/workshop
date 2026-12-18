"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { sampleMessages, sampleOrganizers, sampleReports, sampleUsers, sampleWorkshops,
  type Listing, type Organizer, type User, type Message, type Report } from "./model";
import { Modal } from "./ui";
import { useDrafts, useRecords } from "./drafts";

type Confirmation = { title: string; description: string; onConfirm: () => void };

function usePreviewData() {
  const { records, update } = useRecords({
    workshops: sampleWorkshops, organizers: sampleOrganizers, users: sampleUsers,
    messages: sampleMessages, reports: sampleReports,
  });
  const [notice, notify] = useState("");
  const [prompt, setPrompt] = useState<Confirmation | null>(null);

  return {
    ...records, notice, notify, prompt, setPrompt,
    confirm(title: string, description: string, onConfirm: () => void) {
      setPrompt({ title, description, onConfirm });
    },
    saveWorkshop(item: Listing) {
      update("workshops", current => [item, ...current.filter(w => w.id !== item.id)]);
    },
    saveOrganizer(item: Organizer) {
      update("organizers", current => current.some(o => o.id === item.id)
        ? current.map(o => o.id === item.id ? item : o) : [item, ...current]);
    },
    saveUser(item: User) { update("users", current => current.map(u => u.id === item.id ? item : u)); },
    saveMessage(item: Message) { update("messages", current => current.map(m => m.id === item.id ? item : m)); },
    saveReport(item: Report) { update("reports", current => current.map(r => r.id === item.id ? item : r)); },
  };
}

const AdminContext = createContext<ReturnType<typeof usePreviewData> | null>(null);
export function useAdmin() {
  const data = useContext(AdminContext);
  if (!data) throw new Error("Missing admin preview provider");
  return data;
}

// Prompts and notices belong only to the mounted admin layout.
export function AdminPreview({ children }: { children: ReactNode }) {
  const data = usePreviewData();
  const { prompt, setPrompt, notice, notify } = data;
  const path = usePathname();
  const [previousPath, setPreviousPath] = useState(path);
  if (path !== previousPath) {
    setPreviousPath(path);
    setPrompt(null);
  }

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => notify(""), 5500);
    return () => window.clearTimeout(timer);
  }, [notice, notify]);

  return (
    <AdminContext value={data}>
      <NavigationGuard>
        {children}
        <div role="status" className="admin-notice">{notice}</div>
        {prompt && <Modal key={path} title={prompt.title} onClose={() => setPrompt(null)}>
          <p>{prompt.description}</p>
          <p className="mt-3 text-muted-foreground">Development preview only. No live records will change.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button className="admin-btn secondary" onClick={() => setPrompt(null)}>Cancel</button>
            <button className="admin-btn" onClick={() => { setPrompt(null); prompt.onConfirm(); }}>Confirm</button>
          </div>
        </Modal>}
      </NavigationGuard>
    </AdminContext>
  );
}

function NavigationGuard({ children }: { children: ReactNode }) {
  const { pending, discard } = useDrafts();
  const { confirm, notify } = useAdmin();
  const region = useRef<HTMLDivElement>(null);
  const router = useRouter();
  return (
    <div ref={region} className="admin-preview" onClickCapture={event => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target as Element;
      // WebKit leaves focus on the previous field for pointer-activated buttons.
      // A native dialog restores focus to whichever control was focused at open.
      target.closest<HTMLButtonElement>("button")?.focus({ preventScroll: true });
      const link = target.closest("a");
      if (!link || link.target || link.origin !== location.origin || link.pathname === location.pathname) return;
      const editor = region.current?.querySelector<HTMLFormElement>(".admin-editor");
      const id = editor?.dataset.listing;
      if (id === undefined) return;
      const saving = editor?.getAttribute("aria-busy") === "true";
      const checking = editor?.querySelector(".admin-picker:disabled");
      if (!saving && !pending.has(id) && !checking) return;
      event.preventDefault();
      event.stopPropagation();
      if (saving) return;
      if (checking) {
        notify("Please wait for the image check to finish.");
        return;
      }
      link.focus({ preventScroll: true });
      confirm("Discard changes?", "Your unsaved workshop edits will be lost.", () => {
        discard(id);
        region.current?.querySelector<HTMLDialogElement>(".admin-menu[open]")?.close();
        router.push(link.pathname + link.search + link.hash);
      });
    }}>
      {children}
    </div>
  );
}
