type NoticeModalProps = {
    open: boolean
    title: string
    message: string
    buttonText?: string
    onClose: () => void
    type?: "success" | "error" | "info"
}

export default function NoticeModal({
                                        open,
                                        title,
                                        message,
                                        buttonText = "Đã hiểu",
                                        onClose,
                                        type = "info"
                                    }: NoticeModalProps) {
    if (!open) return null

    return (
        <div className="modalOverlay">
            <div className="modalBox">
                <div className="modalHeader">
                    <h3>{title}</h3>
                </div>

                <div className="modalBody">
                    <p className={`noticeText noticeText${type}`}>
                        {message}
                    </p>
                </div>

                <div className="modalActions modalActionsCenter">
                    <button
                        type="button"
                        className="modalBtn modalBtnPrimary"
                        onClick={onClose}
                    >
                        {buttonText}
                    </button>
                </div>
            </div>
        </div>
    )
}