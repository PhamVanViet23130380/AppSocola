type ConfirmModalProps = {
    open: boolean
    title: string
    message: string
    confirmText?: string
    cancelText?: string
    onConfirm: () => void
    onCancel: () => void
    danger?: boolean
    loading?: boolean
}

export default function ConfirmModal({
                                         open,
                                         title,
                                         message,
                                         confirmText = "Xác nhận",
                                         cancelText = "Đóng",
                                         onConfirm,
                                         onCancel,
                                         danger = false,
                                         loading = false
                                     }: ConfirmModalProps) {
    if (!open) return null

    return (
        <div className="modalOverlay">
            <div className="modalBox">
                <div className="modalHeader">
                    <h3>{title}</h3>
                </div>

                <div className="modalBody">
                    <p>{message}</p>
                </div>

                <div className="modalActions">
                    <button
                        type="button"
                        className="modalBtn modalBtnSecondary"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        {cancelText}
                    </button>

                    <button
                        type="button"
                        className={`modalBtn ${danger ? "modalBtnDanger" : "modalBtnPrimary"}`}
                        onClick={onConfirm}
                        disabled={loading}
                    >
                        {loading ? "Đang xử lý..." : confirmText}
                    </button>
                </div>
            </div>
        </div>
    )
}