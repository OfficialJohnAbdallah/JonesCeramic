import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import "./ConfirmationProvider.css";

const ConfirmationContext = createContext(null);

export function ConfirmationProvider({ children }) {
  const [dialog, setDialog] = useState(null);

  const confirm = useCallback((message, title = "Are you sure?") => new Promise((resolve) => {
    setDialog({ type: "confirm", title, message, resolve });
  }), []);

  const notify = useCallback((message, title = "Notice") => new Promise((resolve) => {
    setDialog({ type: "notice", title, message, resolve });
  }), []);

  // Keeps a blocking modal open for the entire duration of an async operation.
  const withProgress = useCallback(async (message, title = "Please wait", operation) => {
    setDialog({ type: "progress", title, message });
    try {
      return await operation();
    } finally {
      setDialog(null);
    }
  }, []);

  const close = useCallback((result) => {
    if (!dialog) return;
    dialog.resolve(result);
    setDialog(null);
  }, [dialog]);

  useEffect(() => {
    if (!dialog) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event) => {
      if (event.key === "Escape" && dialog.type === "confirm") close(false);
      if (event.key === "Enter" && dialog.type === "notice") close(true);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [dialog, close]);

  return (
    <ConfirmationContext.Provider value={{ confirm, notify, withProgress }}>
      <div inert={dialog ? true : undefined} aria-hidden={dialog ? "true" : undefined}>
        {children}
      </div>
      {dialog && (
        <div className="confirmation-overlay" role="presentation">
          <section className="confirmation-dialog" role="dialog" aria-modal="true" aria-labelledby="confirmation-title">
            <span className="confirmation-dialog__eyebrow">JONES CERAMIC · ADMIN</span>
            <h2 id="confirmation-title">{dialog.title}</h2>
            <p>{dialog.message}</p>
            {dialog.type === "progress" ? (
              <div className="confirmation-progress" role="status" aria-live="polite">
                <span className="confirmation-progress__spinner" aria-hidden="true" />
                <span>Processing. Please do not close this page.</span>
              </div>
            ) : (
              <div className="confirmation-dialog__actions">
                {dialog.type === "confirm" && (
                  <button type="button" className="confirmation-dialog__cancel" onClick={() => close(false)}>Cancel</button>
                )}
                <button type="button" autoFocus className="confirmation-dialog__confirm" onClick={() => close(true)}>
                  {dialog.type === "confirm" ? "Yes, continue" : "OK"}
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </ConfirmationContext.Provider>
  );
}

export function useConfirmation() {
  const context = useContext(ConfirmationContext);
  if (!context) throw new Error("useConfirmation must be used inside ConfirmationProvider");
  return context;
}
