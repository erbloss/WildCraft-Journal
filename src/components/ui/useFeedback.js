import { createContext, useContext } from "react";

// Contexts and hooks for the in-app toast and confirm dialog.
// The provider that fills them lives in Feedback.jsx (kept separate so React fast refresh works).

export const ToastContext = createContext(null);
export const ConfirmContext = createContext(null);

// toast("Entry saved!")  or  toast("Couldn't save.", "error")
export function useToast() {
    const toast = useContext(ToastContext);
    if (!toast) throw new Error("useToast must be used inside <FeedbackProvider>");
    return toast;
}

// const ok = await confirm({ title, message, confirmText })  -> true / false
export function useConfirm() {
    const confirm = useContext(ConfirmContext);
    if (!confirm) throw new Error("useConfirm must be used inside <FeedbackProvider>");
    return confirm;
}
