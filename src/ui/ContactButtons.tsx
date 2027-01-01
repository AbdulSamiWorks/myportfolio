import { useState } from "react";
import { Check, Copy, FileText, Mail } from "lucide-react";
import { FaLinkedin } from "react-icons/fa6";
import { SITE, SOCIALS } from "../content/site.ts";
import { useSide } from "./side.ts";

/** Every way to reach him, one tap each. */
export function ContactButtons() {
  const [copied, setCopied] = useState(false);
  const { cv } = useSide();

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
    <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
      <a href={`mailto:${SITE.email}`} className="btn-main col-span-2">
        <Mail size={18} />
        {SITE.email}
      </a>
      <button type="button" onClick={copy} className="btn-plain" aria-live="polite">
        {copied ? <Check size={18} /> : <Copy size={18} />}
        {copied ? "Copied" : "Copy address"}
      </button>
      <a href={SOCIALS.linkedin} target="_blank" rel="noopener noreferrer" className="btn-plain">
        <FaLinkedin size={18} />
        LinkedIn
      </a>
      <a href={cv.href} target="_blank" rel="noopener" className="btn-plain col-span-2">
        <FileText size={18} />
        {cv.label}
      </a>
    </div>
  );
}
