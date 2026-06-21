import React, { useState } from "react";
import { motion } from "framer-motion";
import { Send, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { SITE, SOCIALS, WEB3FORMS_ACCESS_KEY } from "../../lib/site";

type Status = "idle" | "sending" | "success" | "error";

const ContactForm: React.FC = () => {
  const [form, setForm] = useState({ name: "", email: "", message: "", botcheck: "" });
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email.";
    if (form.message.trim().length < 10) e.message = "Message should be at least 10 characters.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.botcheck) return; // honeypot
    if (!validate()) return;

    // No backend key configured → fall back to the user's mail client.
    if (!WEB3FORMS_ACCESS_KEY) {
      const body = encodeURIComponent(`${form.message}\n\n— ${form.name} (${form.email})`);
      window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(
        `Portfolio message from ${form.name}`
      )}&body=${body}`;
      setStatus("success");
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `Portfolio message from ${form.name}`,
          from_name: form.name,
          email: form.email,
          message: form.message,
        }),
      });
      if (res.ok) {
        setStatus("success");
        setForm({ name: "", email: "", message: "", botcheck: "" });
      } else setStatus("error");
    } catch {
      setStatus("error");
    }
  };

  const field =
    "w-full border-4 border-black bg-white px-4 py-3 font-medium focus:outline-none";

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
      {/* Left: pitch */}
      <div>
        <h1 className="text-4xl font-black md:text-5xl">
          <span className="heading-underline">Let's talk</span>
        </h1>
        <p className="mt-5 max-w-md text-lg text-gray-700">
          Have an AI, research, or full-stack project in mind — or just want to
          connect? Send a message and I'll get back to you.
        </p>
        <a
          href={`mailto:${SITE.email}`}
          className="mt-6 inline-block font-bold underline-offset-2 hover:underline"
        >
          {SITE.email}
        </a>
        <div className="mt-6 flex gap-2">
          <a
            href={SOCIALS.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="flex h-11 w-11 items-center justify-center border-4 border-black bg-white transition-all hover:-translate-y-0.5 hover:shadow-neo"
          >
            <FaGithub />
          </a>
          <a
            href={SOCIALS.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="flex h-11 w-11 items-center justify-center border-4 border-black bg-white transition-all hover:-translate-y-0.5 hover:shadow-neo"
          >
            <FaLinkedin />
          </a>
        </div>
      </div>

      {/* Right: form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="neo-card bg-cream p-6 md:p-8"
      >
        {status === "success" ? (
          <div className="flex flex-col items-center py-10 text-center">
            <CheckCircle2 className="h-14 w-14 text-green-600" />
            <h2 className="mt-4 text-2xl font-black">Message on its way!</h2>
            <p className="mt-2 text-gray-600">
              Thanks for reaching out — I'll reply as soon as I can.
            </p>
            <button onClick={() => setStatus("idle")} className="neo-btn-outline mt-6">
              Send another
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <input
              type="text"
              name="botcheck"
              value={form.botcheck}
              onChange={handleChange}
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
            />
            <div>
              <label className="mb-1 block text-sm font-bold" htmlFor="name">
                Name
              </label>
              <input
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                className={field}
                placeholder="Your name"
              />
              {errors.name && (
                <p className="mt-1 text-sm font-semibold text-red-600">{errors.name}</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-sm font-bold" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                className={field}
                placeholder="you@example.com"
              />
              {errors.email && (
                <p className="mt-1 text-sm font-semibold text-red-600">{errors.email}</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-sm font-bold" htmlFor="message">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                value={form.message}
                onChange={handleChange}
                rows={5}
                className={`${field} resize-none`}
                placeholder="Tell me about your project or idea…"
              />
              {errors.message && (
                <p className="mt-1 text-sm font-semibold text-red-600">{errors.message}</p>
              )}
            </div>

            {status === "error" && (
              <p className="flex items-center gap-2 text-sm font-semibold text-red-600">
                <AlertCircle className="h-4 w-4" /> Something went wrong. Please email me directly.
              </p>
            )}

            <button type="submit" className="neo-btn w-full" disabled={status === "sending"}>
              {status === "sending" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                </>
              ) : (
                <>
                  Send message <Send className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
};

export default ContactForm;
