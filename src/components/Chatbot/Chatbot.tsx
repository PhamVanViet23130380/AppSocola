import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router";
import type { BotReply } from "../../ai/chatbot";
import { getProductPrice } from "../../utils/productPrice";
import "./Chatbot.css";

type Message = { id: number; role: "user" | "bot"; reply: BotReply };
const initial: Message = { id: 0, role: "bot", reply: { text: "Xin chào! Mình là ChocoBOT. Bạn cần tìm socola, hỏi giá hay tư vấn mua hàng?" } };
const suggestions = ["Socola đen 70% giá bao nhiêu?", "Gợi ý hộp quà dưới 300k", "Shop có thanh toán COD không?", "Làm sao đặt hàng?"];

function Chatbot() {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([initial]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const nextId = useRef(1);
    const busy = useRef(false);
    const bottom = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (open) bottom.current?.scrollIntoView({ block: "nearest" });
    }, [messages, open, loading]);

    useEffect(() => {
        if (open) inputRef.current?.focus();
    }, [open]);

    async function send(value: string) {
        const text = value.trim();
        if (!text || text.length > 300 || busy.current) return;
        busy.current = true;
        setLoading(true);
        setInput("");
        setMessages(old => [...old.slice(-39), { id: nextId.current++, role: "user", reply: { text } }]);
        try {
            const { getBotReply } = await import("../../ai/chatbot");
            const reply = await getBotReply(text);
            setMessages(old => [...old, { id: nextId.current++, role: "bot", reply }]);
        } catch {
            setMessages(old => [...old, { id: nextId.current++, role: "bot", reply: { text: "ChocoBOT chưa tải được mô hình. Bạn thử lại nhé." } }]);
        } finally {
            busy.current = false;
            setLoading(false);
        }
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        void send(input);
    }

    return (
        <div className="chocobot" onKeyDown={event => { if (event.key === "Escape") setOpen(false); }}>
            {open && <section className="chocobot-panel" id="chocobot-panel" aria-label="Trợ lý ChocoBOT">
                <header className="chocobot-header">
                    <div><strong>ChocoBOT</strong><span>Trợ lý mua sắm ChocoLuxe</span></div>
                    <button type="button" disabled={loading} onClick={() => setMessages([initial])} aria-label="Xóa cuộc trò chuyện">↻</button>
                    <button type="button" onClick={() => setOpen(false)} aria-label="Đóng chatbot">×</button>
                </header>
                <div className="chocobot-messages" role="log" aria-live="polite" aria-relevant="additions text">
                    {messages.map(message => <div key={message.id} className={`chocobot-message chocobot-${message.role}`}>
                        <div>{message.reply.text}</div>
                        {message.reply.products?.map(product => <Link key={product.id} className="chocobot-product" to={`/san-pham/${encodeURIComponent(product.slug)}`} onClick={() => setOpen(false)}>
                            <img src={product.image} alt="" loading="lazy" />
                            <span><strong>{product.name}</strong><small>{getProductPrice(product).toLocaleString("vi-VN")} đ</small></span>
                        </Link>)}
                        {message.reply.links?.map(link => <Link className="chocobot-link" key={link.to} to={link.to} onClick={() => setOpen(false)}>{link.label}</Link>)}
                    </div>)}
                    {loading && <div className="chocobot-message chocobot-bot">Đang tìm thông tin...</div>}
                    <div ref={bottom} />
                </div>
                {messages.length === 1 && <div className="chocobot-suggestions">{suggestions.map(text => <button key={text} type="button" disabled={loading} onClick={() => void send(text)}>{text}</button>)}</div>}
                <form className="chocobot-form" onSubmit={submit}>
                    <input ref={inputRef} value={input} maxLength={300} onChange={event => setInput(event.target.value)} placeholder="Nhập câu hỏi..." aria-label="Câu hỏi cho ChocoBOT" autoComplete="off" />
                    <button type="submit" disabled={!input.trim() || loading}>Gửi</button>
                </form>
                <div className="chocobot-note">Không nhập mật khẩu hoặc thông tin thanh toán.</div>
            </section>}
            <button className="chocobot-toggle" type="button" aria-label={open ? "Đóng ChocoBOT" : "Mở ChocoBOT"} aria-expanded={open} aria-controls={open ? "chocobot-panel" : undefined} onClick={() => setOpen(value => !value)}>
                {open ? (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                        <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                ) : (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-3.7-.8L3 21l1.8-5.4A8.5 8.5 0 1 1 21 11.5Z" />
                        <circle cx="8" cy="11.5" r="1" fill="currentColor" stroke="none" />
                        <circle cx="12" cy="11.5" r="1" fill="currentColor" stroke="none" />
                        <circle cx="16" cy="11.5" r="1" fill="currentColor" stroke="none" />
                    </svg>
                )}
                <span className="chocobot-tooltip" aria-hidden="true">ChocoBOT</span>
            </button>
        </div>
    );
}

export default Chatbot;
