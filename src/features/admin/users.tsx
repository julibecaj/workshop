"use client";

import { useState } from "react";
import { PeopleList } from "./people-list";
import { useAdmin } from "./preview";
import { Badge, Modal } from "./ui";

export function Users() {
  const { users, saveUser, confirm, notify } = useAdmin();
  const [id, setId] = useState("");
  const user = users.find(item => item.id === id);
  const suspend = user?.status === "Active";
  const action = suspend ? "Suspend" : "Reactivate";

  function moderate() {
    if (!user || user.role !== "Member") return;
    confirm(`${action} ${user.name}?`, "Only the sample account status will change. No access will be granted or revoked.", () => {
      saveUser({ ...user, status: suspend ? "Suspended" : "Active" });
      setId("");
      notify(`Preview updated. ${user.name} is now ${suspend ? "suspended" : "active"}.`);
    });
  }

  return (
    <>
      <PeopleList onOpen={setId} rows={users.map(item => ({
        id: item.id, name: item.name, detail: item.role, status: item.status, search: item.email,
      }))} />
      {user && (
        <Modal title="Account information" onClose={() => setId("")}>
          <h3 className="text-xl font-bold">{user.name} · Sample</h3>
          <dl className="my-6 grid grid-cols-[auto_1fr] gap-4">
            <dt>Email</dt><dd className="wrap-anywhere">{user.email}</dd>
            <dt>Joined</dt><dd>{user.joined}</dd>
            <dt>Role</dt><dd>{user.role}</dd>
            <dt>Status</dt><dd><Badge>{user.status}</Badge></dd>
          </dl>
          <div className="flex flex-wrap items-center gap-4">
            {user.role === "Member"
              ? <button className="admin-btn secondary" aria-haspopup="dialog" onClick={moderate}>{action} member</button>
              : <p>Administrator accounts are read-only in this preview.</p>}
            <button className="admin-link" onClick={() => setId("")}>Close</button>
          </div>
        </Modal>
      )}
    </>
  );
}
