"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { sampleMessages, sampleOrganizers, sampleReports, sampleUsers, sampleWorkshops,
  type Listing, type Organizer, type User, type Message, type Report } from "./model";
import { Modal } from "./ui";

type Confirmation = { title: string; description: string; onConfirm: () => void };

function usePreviewData() {
  const [workshops, setWorkshops] = useState(sampleWorkshops);
  const [organizers, setOrganizers] = useState(sampleOrganizers);
  const [users, setUsers] = useState(sampleUsers);
  const [messages, setMessages] = useState(sampleMessages);
  const [reports, setReports] = useState(sampleReports);
  const [dirty, setDirty] = useState(false);
  // A same-document history traversal may unmount the editor without beforeunload.
  const [pending, setPending] = useState<Listing | null>(null);
  const [notice, notify] = useState("");
  const [prompt, setPrompt] = useState<Confirmation | null>(null);

  return {
    workshops, organizers, users, messages, reports, dirty, setDirty, pending, setPending, notice, notify, prompt, setPrompt,
    confirm(title: string, description: string, onConfirm: () => void) {
      setPrompt({ title, description, onConfirm });
    },
    saveWorkshop(item: Listing) {
      setPending(previous => previous?.id === item.id ? null : previous);
      setWorkshops(current => [item, ...current.filter(w => w.id !== item.id)]);
    },
    saveOrganizer(item: Organizer) {
      setOrganizers(current => current.some(o => o.id === item.id)
        ? current.map(o => o.id === item.id ? item : o) : [item, ...current]);
    },
    saveUser(item: User) { setUsers(current => current.map(u => u.id === item.id ? item : u)); },
    saveMessage(item: Message) { setMessages(current => current.map(m => m.id === item.id ? item : m)); },
    saveReport(item: Report) { setReports(current => current.map(r => r.id === item.id ? item : r)); },
  };
}

const AdminContext = createContext<ReturnType<typeof usePreviewData> | null>(null);
export function useAdmin() {
  const data = useContext(AdminContext);
  if (!data) throw new Error("Missing admin preview provider");
  return data;
}

// Scope sample data to the admin layout. No session, authorisation or persistence.
export function AdminPreview({ children }: { children: ReactNode }) {
  const data = usePreviewData();
  const { prompt, setPrompt, dirty, setDirty, notice, notify } = data;
  const router = useRouter();
  const path = usePathname();
  const region = useRef<HTMLDivElement>(null);
  const [previousPath, setPreviousPath] = useState(path);
  if (path !== previousPath) {
    setPreviousPath(path);
    setPrompt(null);
    setDirty(false);
  }

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => notify(""), 5500);
    return () => window.clearTimeout(timer);
  }, [notice, notify]);

  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) { event.preventDefault(); event.returnValue = true; }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  return (
    <AdminContext value={data}>
      <div ref={region} className="admin-preview" onClickCapture={event => {
        if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = (event.target as Element).closest("a");
        if (!link || link.target || link.origin !== location.origin || link.href === location.href || link.getAttribute("href")?.startsWith("#")) return;
        const saving = region.current?.querySelector(".admin-editor[aria-busy=true]");
        if (!dirty && !saving) return;
        event.preventDefault();
        event.stopPropagation();
        if (saving) return;
        data.confirm("Discard changes?", "Your unsaved workshop edits will be lost.", () => {
          data.setPending(null);
          setDirty(false);
          region.current?.querySelector<HTMLDialogElement>(".admin-menu[open]")?.close();
          router.push(link.pathname + link.search + link.hash);
        });
      }}>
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
      </div>
    </AdminContext>
  );
}
