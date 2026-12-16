import { useEffect, useRef } from 'react';

export const Field = ({ label, hint, children }) => (
  <label className="adm-field">
    <span className="adm-label">{label}</span>
    {children}
    {hint && <span className="adm-hint">{hint}</span>}
  </label>
);

export const Problem = ({ children, onRetry }) => (
  <div className="adm-problem" role="alert">
    <p>{children}</p>
    {onRetry && (
      <button type="button" className="adm-btn" onClick={onRetry}>
        Try again
      </button>
    )}
  </div>
);

export const Loading = () => (
  <p className="adm-loading" role="status">
    Loading…
  </p>
);

/** A native dialog: the browser handles focus, Escape and the page behind it. */
export function Dialog({ title, onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    dialog.querySelector('[data-first]')?.focus(); // otherwise the first control, which may be Delete
    window.lenis?.stop();
    return () => {
      dialog.close();
      window.lenis?.start();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="adm-dialog"
      aria-label={title}
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <h2 className="font-arsenica">{title}</h2>
      {children}
    </dialog>
  );
}

export const DeleteDialog = ({ name, busy, onDelete, onClose }) => (
  <Dialog title={`Delete ${name}?`} onClose={onClose}>
    <p>It comes off the site straight away. This can’t be undone.</p>
    <div className="adm-actions">
      <button type="button" className="adm-btn adm-btn-danger" disabled={busy} onClick={onDelete}>
        {busy ? 'Deleting…' : 'Delete'}
      </button>
      <button type="button" className="adm-btn" data-first onClick={onClose}>
        Keep it
      </button>
    </div>
  </Dialog>
);
