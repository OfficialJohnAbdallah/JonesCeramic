
import { AlertTriangle, X } from "lucide-react";
import "./PopupWindow.css";

function PopupWindow({
    isOpen,
    title,
    message,
    confirmText = "Confirm",
    cancelText = "Cancel",
    onConfirm,
    onCancel,
    danger = true
}) {
    if (!isOpen) return null;

    return (
        <div
            className="confirm-overlay"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) {
                    onCancel();
                }
            }}
        >
            <div className="confirm-modal">

                <button
                    className="confirm-close"
                    onClick={onCancel}
                    aria-label="Close"
                >
                    <X size={19} />
                </button>

                <div className="confirm-icon">
                    <AlertTriangle size={25} strokeWidth={1.5} />
                </div>

                <span className="confirm-eyebrow">
                    JONES CERAMIC
                </span>

                <h2>{title}</h2>

                <p>{message}</p>

                <div className="confirm-actions">

                    <button
                        className="confirm-cancel"
                        onClick={onCancel}
                    >
                        {cancelText}
                    </button>

                    <button
                        className={`confirm-accept ${danger ? "danger" : ""}`}
                        onClick={onConfirm}
                    >
                        {confirmText}
                    </button>

                </div>

            </div>
        </div>
    );
}

export default PopupWindow;
