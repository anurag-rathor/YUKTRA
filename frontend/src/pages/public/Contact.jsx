import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, Send } from "lucide-react";

const SUPPORT_EMAIL = "anuragrathorji7830@gmail.com";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const submit = (event) => {
    event.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = "Name must be at least 2 characters";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Enter a valid email address";
    if (!form.subject.trim()) next.subject = "Subject is required";
    if (!form.message.trim()) next.message = "Message is required";
    if (form.message.length > 2000) next.message = "Message cannot exceed 2000 characters";
    setErrors(next); setNotice("");
    if (Object.keys(next).length) return;
    const body = [
      `Name: ${form.name.trim()}`,
      `Email: ${form.email.trim()}`,
      "",
      form.message.trim(),
    ].join("\n");
    const composeParams = new URLSearchParams({
      view: "cm",
      fs: "1",
      to: SUPPORT_EMAIL,
      su: form.subject.trim(),
      body,
    });
    window.location.href = `https://mail.google.com/mail/?${composeParams.toString()}`;
    setNotice("Opening Gmail with your inquiry. Review it and press Send to contact support.");
  };
  return (
    <div className="public-inner content-page">
      <div className="public-page-heading"><span className="eyebrow">CONTACT US</span><h1>Have a question or partnership idea?</h1><p>Fill in the details below to prepare an email to our support team.</p></div>
      <div className="contact-layout">
        <aside className="contact-info"><div className="feature-icon"><Mail size={20} /></div><h2>Contact support</h2><p>For account or product questions, start with the FAQ or email us at <a href={`https://mail.google.com/mail/?${new URLSearchParams({ view: "cm", fs: "1", to: SUPPORT_EMAIL }).toString()}`}>{SUPPORT_EMAIL}</a>.</p><Link className="text-btn" to="/faq">Browse FAQ →</Link></aside>
        <form className="form-card contact-form" onSubmit={submit}>
          {notice && <div className="form-error" role="status">{notice}</div>}
          <div className="form-grid">
            <div className="field"><label htmlFor="contact-name">Name</label><input className="text-input" id="contact-name" value={form.name} onChange={(e)=>set("name",e.target.value)} />{errors.name && <small className="field-error">{errors.name}</small>}</div>
            <div className="field"><label htmlFor="contact-email">Email</label><input className="text-input" id="contact-email" type="email" value={form.email} onChange={(e)=>set("email",e.target.value)} />{errors.email && <small className="field-error">{errors.email}</small>}</div>
          </div>
          <div className="field"><label htmlFor="contact-subject">Subject</label><input className="text-input" id="contact-subject" value={form.subject} onChange={(e)=>set("subject",e.target.value)} />{errors.subject && <small className="field-error">{errors.subject}</small>}</div>
          <div className="field"><label htmlFor="contact-message">Message</label><textarea className="text-input" id="contact-message" rows="7" maxLength="2000" value={form.message} onChange={(e)=>set("message",e.target.value)} /><span className="character-count">{form.message.length}/2000</span>{errors.message && <small className="field-error">{errors.message}</small>}</div>
          <button className="primary-btn compact" type="submit">Open email to submit <Send size={16} /></button>
        </form>
      </div>
    </div>
  );
}
