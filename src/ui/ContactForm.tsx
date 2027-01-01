import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { SITE, WEB3FORMS_ACCESS_KEY } from "../content/site.ts";
import { Ledge } from "../season/SeasonLayer.tsx";

type Status = "writing" | "sending" | "sent" | "opened" | "failed";
type Field = "name" | "email" | "message";

const CHECKS: Record<Field, (value: string) => string | null> = {
  name: (value) => (value.trim() ? null : "Write your name so I know who to answer."),
  email: (value) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
      ? null
      : "Write a full email address, like you@company.com.",
  message: (value) => (value.trim() ? null : "Write a line or two about it."),
};

const SENDS_BY_ITSELF = WEB3FORMS_ACCESS_KEY !== "";

/**
 * Sends the message when a Web3Forms key is set. Without one it opens the
 * visitor's email app with everything filled in, and says so.
 */
export function ContactForm() {
  const [values, setValues] = useState<Record<Field, string>>({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<Status>("writing");

  const check = (field: Field) => {
    const problem = CHECKS[field](values[field]);
    setErrors((known) => ({ ...known, [field]: problem ?? undefined }));
    return problem === null;
  };

  const send = async (event: FormEvent) => {
    event.preventDefault();
    const fields: Field[] = ["name", "email", "message"];
    const wrong = fields.filter((field) => !check(field));
    if (wrong.length > 0) {
      document.getElementById(wrong[0])?.focus();
      return;
    }
    const subject = `Portfolio message from ${values.name.trim()}`;
    if (!SENDS_BY_ITSELF) {
      const body = `${values.message.trim()}\n\n${values.name.trim()}\n${values.email.trim()}`;
      window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setStatus("opened");
      return;
    }
    setStatus("sending");
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: WEB3FORMS_ACCESS_KEY, subject, ...values }),
      });
      setStatus(response.ok ? "sent" : "failed");
    } catch {
      setStatus("failed");
    }
  };

  return (
    <form
      onSubmit={send}
      noValidate
      className="panel relative p-5 text-ink sm:p-7"
    >
      <div className="pointer-events-none absolute inset-x-3 top-0 h-0">
        <Ledge border={0} />
      </div>
      {(["name", "email", "message"] as const).map((field) => (
        <FormField
          key={field}
          field={field}
          value={values[field]}
          error={errors[field]}
          onChange={(value) => {
            setValues((known) => ({ ...known, [field]: value }));
            if (errors[field]) setErrors((known) => ({ ...known, [field]: undefined }));
          }}
          onBlur={() => values[field] && check(field)}
        />
      ))}

      <button type="submit" disabled={status === "sending"} className="btn-main w-full disabled:opacity-60">
        <Send size={18} />
        {SENDS_BY_ITSELF
          ? status === "sending"
            ? "Sending"
            : "Send the message"
          : "Write it in my email app"}
      </button>
      <p role="status" className="mt-3 text-[0.97rem] leading-snug text-soft empty:hidden">
        {MESSAGES[status]}
      </p>
    </form>
  );
}

const MESSAGES: Record<Status, string> = {
  writing: SENDS_BY_ITSELF ? "" : "This opens your email app with the message ready to send.",
  sending: "",
  sent: "Sent. Thank you, I'll write back to the address you gave.",
  opened: `Your email app should be open now. Press send there. If nothing opened, write to ${SITE.email}.`,
  failed: `That didn't go through. Please write to ${SITE.email} instead.`,
};

const LABELS: Record<Field, string> = { name: "Your name", email: "Your email", message: "Your message" };

function FormField({
  field,
  value,
  error,
  onChange,
  onBlur,
}: {
  field: Field;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  onBlur: () => void;
}) {
  const shared = {
    id: field,
    name: field,
    value,
    onBlur,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${field}-error` : undefined,
    className:
      "mt-1.5 block w-full rounded-xl border border-ink/25 bg-surface px-3.5 py-2.5 text-[1.05rem] transition-colors hover:border-ink/50 aria-[invalid]:border-warn",
  };
  return (
    <div className="mb-5">
      <label htmlFor={field} className="font-medium">
        {LABELS[field]}
      </label>
      {field === "message" ? (
        <textarea {...shared} rows={5} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input
          {...shared}
          type={field === "email" ? "email" : "text"}
          autoComplete={field}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      {error && (
        <p id={`${field}-error`} className="mt-1.5 leading-snug text-warn">
          {error}
        </p>
      )}
    </div>
  );
}
