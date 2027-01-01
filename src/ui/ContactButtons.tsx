import { useState } from "react";
import { Check, Copy, FileText, Mail } from "lucide-react";
import { FaLinkedin } from "react-icons/fa6";
import { SITE, SOCIALS } from "../content/site.ts";

/** Every way to reach him, one tap each. */
export function ContactButtons() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${SITE.email}`;
    }
  };

  return (
    <div className="flex flex-wrap gap-3">
      <a href={`mailto:${SITE.email}`} className="btn-sun">
        <Mail size={20} strokeWidth={2.5} />
        {SITE.email}
      </a>
      <button type="button" onClick={copy} className="btn-plain" aria-live="polite">
        {copied ? <Check size={20} strokeWidth={3} /> : <Copy size={20} strokeWidth={2.5} />}
        {copied ? "Copied" : "Copy address"}
      </button>
      <a href={SOCIALS.linkedin} target="_blank" rel="noopener noreferrer" className="btn-plain">
        <FaLinkedin size={20} />
        LinkedIn
      </a>
      <a href={SITE.resume} target="_blank" rel="noopener" className="btn-plain">
        <FileText size={20} strokeWidth={2.5} />
        Résumé
      </a>
    </div>
  );
}
