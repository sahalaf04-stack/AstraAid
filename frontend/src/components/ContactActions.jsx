import { useState } from "react";
import {
  BellRing,
  Loader2,
  Phone,
  MessageSquare,
  MessageCircle
} from "lucide-react";
import { api } from "../services/api.js";

export default function ContactActions({ alert, onDone, compact = false }) {
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const phone = alert.phone || "";

  // Convert Indian mobile numbers into WhatsApp international format.
  const getWhatsAppNumber = () => {
    let number = phone.replace(/\D/g, "");

    if (number.length === 10) {
      number = "91" + number;
    }

    return number;
  };

  const emergencyMessage =
    `AstraAid Emergency Alert\n\n` +
    `Hello ${alert.full_name || "User"},\n` +
    `We received your ${alert.category || "emergency"} SOS alert.\n` +
    `Our emergency response team is trying to contact you.\n` +
    `Please stay safe and keep your phone available.\n\n` +
    `- AstraAid Team`;

  const whatsappLink = phone
    ? `https://wa.me/${getWhatsAppNumber()}?text=${encodeURIComponent(emergencyMessage)}`
    : "#";

  const act = async (action) => {
    setBusy(action);
    setErr("");

    try {
      const updated = await api.adminRespond(alert.id, action);

      setMsg(
        action === "PING"
          ? "User notified on their dashboard"
          : "Call recorded"
      );

      onDone && onDone(updated);

      setTimeout(() => setMsg(""), 6000);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy("");
    }
  };

  return (
    <div className={`contact ${compact ? "contact-compact" : ""}`}>
      {!compact && <strong className="contact-title">Contact User</strong>}

      <div className="contact-btns">

        {/* Phone Call */}
        <a
          className="btn btn-primary btn-sm"
          href={phone ? `tel:${phone}` : undefined}
          onClick={(e) => {
            if (!phone) {
              e.preventDefault();
              setErr("User phone number is unavailable.");
              return;
            }
            act("CALL");
          }}
        >
          <Phone size={14} /> Call
        </a>

        {/* WhatsApp */}
        <a
          className="btn btn-dark btn-sm"
          href={phone ? whatsappLink : undefined}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            if (!phone) {
              e.preventDefault();
              setErr("User phone number is unavailable.");
            }
          }}
        >
          <MessageCircle size={14} /> WhatsApp
        </a>

        {/* SMS */}
        <a
          className="btn btn-dark btn-sm"
          href={
            phone
              ? `sms:${phone}?body=${encodeURIComponent(emergencyMessage)}`
              : undefined
          }
          onClick={(e) => {
            if (!phone) {
              e.preventDefault();
              setErr("User phone number is unavailable.");
            }
          }}
        >
          <MessageSquare size={14} /> SMS
        </a>

        {/* In-app notification */}
        <button
          className="btn btn-dark btn-sm"
          onClick={() => act("PING")}
          disabled={Boolean(busy)}
        >
          {busy === "PING" ? (
            <Loader2 size={14} className="spin" />
          ) : (
            <BellRing size={14} />
          )}
          Ping Me
        </button>

      </div>

      {msg && <small className="contact-msg">{msg}</small>}
      {err && <small className="contact-err">{err}</small>}
    </div>
  );
}