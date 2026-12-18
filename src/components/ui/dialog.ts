// WebKit doesn't focus a button on pointer activation. Native dialogs restore
// the previously focused element, so establish the intended return target first.
export function openDialog(trigger: HTMLElement, dialog: HTMLDialogElement | null) {
  trigger.focus({ preventScroll: true });
  dialog?.showModal();
}
