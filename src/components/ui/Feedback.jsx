import { useCallback, useEffect, useRef, useState } from "react";

import { ToastContext, ConfirmContext } from "./useFeedback";
import "../../styles/feedback.css";

/*
In-app replacements for the browser's alert() and confirm() pop-ups, styled to match the app.

Wrap the app in <FeedbackProvider> once (see main.jsx), then in any component
(importing the hooks from ./useFeedback):

    const toast = useToast();
    toast("Entry saved!");                                   // success (default)
    toast("Couldn't save. Please try again.", "error");      // error

    const confirm = useConfirm();
    if (!(await confirm({ message: "Delete this entry?", confirmText: "Delete" }))) return;

Toasts live above the router, so one shown right before navigate() stays visible on the next page.
*/

const TOAST_DURATION_MS = 3500;

export function FeedbackProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const nextId = useRef(0);

    // confirm dialog: the options being shown, plus the resolve() of the promise the caller is awaiting
    const [confirmOptions, setConfirmOptions] = useState(null);
    const resolveConfirm = useRef(null);

    const dismissToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const toast = useCallback((message, type = "success") => {
        const id = nextId.current++;
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => dismissToast(id), TOAST_DURATION_MS);
    }, [dismissToast]);

    const confirm = useCallback((options) => {
        return new Promise((resolve) => {
            resolveConfirm.current = resolve;
            setConfirmOptions(typeof options === "string" ? { message: options } : options);
        });
    }, []);

    function closeConfirm(result) {
        resolveConfirm.current?.(result);
        resolveConfirm.current = null;
        setConfirmOptions(null);
    }

    return (
        <ToastContext.Provider value={toast}>
            <ConfirmContext.Provider value={confirm}>
                {children}

                {/* screen readers announce new toasts; errors interrupt, successes wait their turn */}
                <div className="toast-stack" aria-live="polite">
                    {toasts.map((t) => (
                        <div
                            key={t.id}
                            className={`toast toast-${t.type}`}
                            role={t.type === "error" ? "alert" : "status"}
                        >
                            <span>{t.message}</span>
                            <button
                                type="button"
                                className="toast-close"
                                aria-label="Dismiss message"
                                onClick={() => dismissToast(t.id)}
                            >
                                ×
                            </button>
                        </div>
                    ))}
                </div>

                {confirmOptions && (
                    <ConfirmDialog
                        {...confirmOptions}
                        onConfirm={() => closeConfirm(true)}
                        onCancel={() => closeConfirm(false)}
                    />
                )}
            </ConfirmContext.Provider>
        </ToastContext.Provider>
    );
}

// uses the native <dialog> element, which traps keyboard focus, closes on Escape, and dims the page
function ConfirmDialog({
    title = "Are you sure?",
    message,
    confirmText = "OK",
    cancelText = "Cancel",
    onConfirm,
    onCancel,
}) {
    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        dialog.showModal();
        return () => dialog.close();
    }, []);

    return (
        <dialog
            ref={dialogRef}
            className="confirm-dialog"
            aria-labelledby="confirm-dialog-title"
            // Escape key
            onCancel={(e) => {
                e.preventDefault();
                onCancel();
            }}
            // clicking the dimmed backdrop (outside the box) counts as Cancel
            onClick={(e) => {
                if (e.target === dialogRef.current) onCancel();
            }}
        >
            <div className="confirm-dialog-body">
                <h2 id="confirm-dialog-title">{title}</h2>
                {message && <p>{message}</p>}

                <div className="confirm-dialog-buttons">
                    {/* Cancel gets focus first so pressing Enter never deletes by accident */}
                    <button type="button" className="button-secondary" onClick={onCancel} autoFocus>
                        {cancelText}
                    </button>
                    <button type="button" onClick={onConfirm}>
                        {confirmText}
                    </button>
                </div>
            </div>
        </dialog>
    );
}
