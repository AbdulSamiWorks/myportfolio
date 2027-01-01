import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, ChevronDown, ExternalLink, FileText, Link2, Mail, PenLine } from "lucide-react";
import { SIDES, type Side } from "../content/sides.ts";
import { SITE } from "../content/site.ts";
import { useSeen } from "../ui/useSeen.ts";
import { inWords, isUsed, readPost, roleIn, toAddress, whereToLook, YEARS, type Answer, type Mark, type Proof } from "./match.ts";
import { useHandedOver } from "./handover.ts";
import { SAMPLES } from "./samples.ts";
import { useRequest } from "./useRequest.ts";

const TITLE: Record<Side, string> = {
  software: "Hiring? Paste your job post",
  research: "Have an open position? Paste it here",
};

/**
 * Turns the portfolio around: instead of reading everything, a recruiter pastes
 * the job post and sees where each skill can be checked. A link can carry the
 * answer, so an application can open the site on exactly what that company asked for.
 */
export function JobMatch({ side }: { side: Side }) {
  const request = useRequest();
  const [dismissed, setDismissed] = useState(false);
  const handed = useHandedOver();

  return (
    <section id="match" className="wrap pt-16 sm:pt-28">
      {request && !dismissed && !handed ? (
        <>
          <h2 className="title-lg">For {request.name || "your post"}</h2>
          <p className="mb-7 mt-3 max-w-2xl text-lg text-soft sm:mb-9">
            {coverage(request.answer, "you asked for")} {howSure(request.answer)}
          </p>
          <Proofs answer={request.answer} wide />
          <div className="mt-7 flex flex-wrap gap-2.5">
            <EmailButton side={side} role={request.name} answer={request.answer} />
            <a href={SIDES[side].cv.href} target="_blank" rel="noopener" className="btn-plain grow sm:grow-0">
              <FileText size={18} />
              {SIDES[side].cv.open}
            </a>
            <button type="button" className="btn-plain grow sm:grow-0" onClick={() => setDismissed(true)}>
              Check another post
            </button>
          </div>
        </>
      ) : (
        <>
          <h2 className="title-lg">{TITLE[side]}</h2>
          <p className="mb-6 mt-3 max-w-2xl text-lg text-soft sm:mb-8">
            The skills I can show light up, each with a place to check it. Gaps are named too. Your
            post never leaves your browser.
          </p>
          <Checker key={handed} side={side} handed={handed} startEmpty={dismissed && !handed} />
        </>
      )}
    </section>
  );
}

interface Shown {
  post: string;
  /** Which made-up post this is, or null when it is the visitor's own. */
  sample: number | null;
}

/** Kept while someone moves between pages, so Back still shows their post. Only in memory. */
const lastShown: Partial<Record<Side, Shown>> = {};

function Checker({ side, handed, startEmpty }: { side: Side; handed: string; startEmpty: boolean }) {
  const samples = SAMPLES[side];
  const [{ post, sample }, setShown] = useState<Shown>(
    () => (handed ? { post: handed, sample: null } : lastShown[side]) ?? { post: samples[0].post, sample: 0 },
  );
  const [writing, setWriting] = useState(startEmpty);
  const [draft, setDraft] = useState("");
  const [holder, seen] = useSeen<HTMLDivElement>(0.2);
  const box = useRef<HTMLTextAreaElement>(null);
  const justPasted = useRef(false);
  const id = useId();
  const { text, marks, answer } = useMemo(() => readPost(post), [post]);

  useEffect(() => {
    if (writing) box.current?.focus({ preventScroll: true });
  }, [writing]);

  const show = (next: Shown) => {
    lastShown[side] = next;
    setShown(next);
    setWriting(false);
  };
  const check = (own: string) => {
    if (own.trim() !== "") show({ post: own, sample: null });
  };
  const isSample = !writing && sample !== null;

  return (
    <div ref={holder} className="grid items-start gap-x-10 gap-y-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] xl:gap-x-14">
      <div className="rounded-3xl bg-tint p-2.5 sm:p-5 lg:sticky lg:top-28">
        <div className="mb-2.5 flex flex-wrap items-center gap-2 pl-1 sm:mb-3.5" role="group" aria-label="Made-up posts to try">
          <span aria-hidden className="mr-0.5 text-[0.95rem] text-soft">
            Try one
          </span>
          {samples.map(({ label, post: example }, index) => (
            <button
              key={label}
              type="button"
              className="chip"
              aria-pressed={!writing && sample === index}
              onClick={() => show({ post: example, sample: index })}
            >
              {label}
            </button>
          ))}
        </div>

        {writing ? (
          <>
            <label htmlFor={id} className="sr-only">
              Your job post
            </label>
            <textarea
              id={id}
              ref={box}
              value={draft}
              rows={9}
              placeholder="Paste the whole post, or just the list of skills"
              className="panel block w-full resize-y px-4 py-3.5 leading-relaxed placeholder:text-soft"
              onPaste={() => (justPasted.current = true)}
              onChange={(event) => {
                setDraft(event.target.value);
                if (justPasted.current) check(event.target.value);
                justPasted.current = false;
              }}
            />
          </>
        ) : (
          <div
            key={text}
            className={`panel px-4 py-3.5 sm:px-5 sm:py-4 ${
              isSample ? "" : "max-h-[17.5rem] overflow-y-auto sm:max-h-[26rem]"
            } ${seen ? "reading" : ""}`}
          >
            <p className="whitespace-pre-line leading-relaxed">
              <Marked text={text} marks={marks} />
            </p>
          </div>
        )}

        <div className="mt-2.5 flex gap-2.5 sm:mt-3.5">
          {writing ? (
            <button type="button" className="btn-main grow" disabled={draft.trim() === ""} onClick={() => check(draft)}>
              Check this post
            </button>
          ) : (
            <button
              type="button"
              className={`grow ${isSample ? "btn-main" : "btn-plain"}`}
              onClick={() => {
                setDraft(isSample ? "" : post);
                setWriting(true);
              }}
            >
              <PenLine size={18} />
              {isSample ? "Paste your own post" : "Change the post"}
            </button>
          )}
        </div>
      </div>

      <div>
        {writing ? (
          <p className="text-lg text-soft">The answer shows up here as soon as you paste a post.</p>
        ) : (
          <>
            <h3 className="title-md" aria-live="polite">
              {coverage(answer)}
            </h3>
            {answer.have.length > 0 && <p className="mt-1 text-soft">{howSure(answer)}</p>}
            <Proofs answer={answer} short={isSample} />
            {!isSample && answer.have.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2.5">
                <EmailButton side={side} role={roleIn(post)} answer={answer} />
                <LinkMaker key={post} side={side} role={roleIn(post)} answer={answer} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/** The post itself, with every known skill gone over with a marker pen. */
function Marked({ text, marks }: { text: string; marks: Mark[] }) {
  const pieces: ReactNode[] = [];
  let at = 0;
  marks.forEach(({ start, end, skill }, index) => {
    pieces.push(text.slice(at, start));
    pieces.push(
      <mark key={start} className={skill.proof ? "found" : "missing"} style={{ "--i": Math.min(index, 24) } as CSSProperties}>
        {text.slice(start, end)}
      </mark>,
    );
    at = end;
  });
  pieces.push(text.slice(at));
  return <>{pieces}</>;
}

/** "I cover 11 of the 12 skills it asks for." */
function coverage({ have, gaps }: Answer, asked = "it asks for"): string {
  const all = have.length + gaps.length;
  if (all === 0) return "I found no skills in this text. Try the part that lists what you need.";
  if (have.length === 0) return "I can't show any of these skills yet. This one is for someone else.";
  if (gaps.length === 0) return all === 1 ? `I cover the one skill ${asked}.` : `I cover all ${all} skills ${asked}.`;
  const honest = have.length / all < 0.35 ? " It may not be the right job for me." : "";
  return `I cover ${have.length} of the ${all} skills ${asked}.${honest}`;
}

/** Building something and taking a course are not the same, so the number says which is which. */
function howSure({ have }: Answer): string {
  const used = have.filter(isUsed).length;
  const learned = have.length - used;
  if (learned === 0) return have.length === 1 ? "You can check it in my work." : "You can check all of them in my work.";
  if (used === 0) return "From my résumé and courses, not from work on this site.";
  return `You can check ${used} in my work. ${learned} ${learned === 1 ? "is" : "are"} from my résumé or courses.`;
}

/** How many of them a phone shows for a made-up post. */
const SHORT = 2;

function Proofs({ answer, wide = false, short = false }: { answer: Answer; wide?: boolean; short?: boolean }) {
  const proofs = useMemo(() => whereToLook(answer.have), [answer]);
  const [all, setAll] = useState(false);
  const { gaps, years } = answer;
  const long = short && proofs.length > SHORT + 1;
  return (
    <>
      <ul className={wide ? "grid gap-2.5 sm:gap-4 md:grid-cols-2" : "mt-4 divide-y divide-line border-y border-line"}>
        {proofs.map((proof, index) => (
          <li
            key={proof.id}
            className={`${wide ? "panel px-4 py-3.5 sm:px-5 sm:py-4" : "py-3.5"} ${
              long && !all && index >= SHORT ? "hidden sm:block" : ""
            }`}
          >
            <ProofRow proof={proof} />
          </li>
        ))}
      </ul>
      {long && (
        <button type="button" className="btn-plain mt-3.5 w-full sm:hidden" aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? "Show fewer" : `Show the other ${proofs.length - SHORT}`}
          <ChevronDown size={18} className={`transition-transform ${all ? "rotate-180" : ""}`} />
        </button>
      )}
      {(gaps.length > 0 || years !== null) && (
        <p className="mt-4 leading-relaxed text-soft">
          {gaps.length > 0 && (
            <>
              <strong>Not on this site yet:</strong> {inWords(gaps.map(({ name }) => name))}.{" "}
            </>
          )}
          {years !== null && `The post asks for ${years} years of experience. I have ${YEARS}+.`}
        </p>
      )}
    </>
  );
}

function ProofRow({ proof: { place, skills } }: { proof: Proof }) {
  const outside = place.href.startsWith("http") || place.href.endsWith(".pdf");
  const title = (
    <>
      {place.title}
      {outside ? <ExternalLink size={15} className="shrink-0" /> : <ArrowRight size={16} className="shrink-0" />}
    </>
  );
  const look = "-my-1 inline-flex items-center gap-1.5 py-1 font-semibold transition-colors hover:text-accent";
  return (
    <>
      {outside ? (
        <a href={place.href} target="_blank" rel="noopener noreferrer" className={look}>
          {title}
        </a>
      ) : (
        <Link to={place.href} className={look}>
          {title}
        </Link>
      )}
      <p className="text-[0.95rem] leading-snug text-soft">{place.fact}</p>
      <ul className="mt-2.5 flex flex-wrap gap-1.5">
        {skills.map(({ name, detail }) => (
          <li key={name} className={`rounded-lg px-2 py-1 text-[0.9rem] leading-snug ${place.weak ? "border border-line" : "bg-tint"}`}>
            <span className="font-medium">{name}</span>
            {detail && <span className="text-soft"> {detail}</span>}
          </li>
        ))}
      </ul>
    </>
  );
}

function EmailButton({ side, role, answer }: { side: Side; role: string; answer: Answer }) {
  const subject = role ? `About ${role}` : side === "research" ? "About a position" : "About a role";
  const body = [
    `Hi ${SITE.name},`,
    "",
    "",
    "",
    `Your site covers: ${inWords(answer.have.map(({ name }) => name))}.`,
    ...(answer.gaps.length > 0 ? [`Not yet: ${inWords(answer.gaps.map(({ name }) => name))}.`] : []),
  ].join("\n");
  return (
    <a
      href={`mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`}
      className="btn-main grow sm:grow-0"
    >
      <Mail size={18} />
      Email me about it
    </a>
  );
}

/** A link that opens the site with this answer, to send to a colleague or put in an application. */
function LinkMaker({ side, role, answer }: { side: Side; role: string; answer: Answer }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(role);
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  const id = useId();

  if (!open) {
    return (
      <button type="button" className="btn-plain grow sm:grow-0" onClick={() => setOpen(true)}>
        <Link2 size={18} />
        Make a link for this post
      </button>
    );
  }

  const copy = async () => {
    const made = `${window.location.origin}${SIDES[side].home}${toAddress({ name, answer })}`;
    setLink(made);
    try {
      await navigator.clipboard.writeText(made);
      setCopied(true);
    } catch {
      setCopied(false); // The link is shown below, ready to select.
    }
  };

  return (
    <form
      className="panel w-full p-4 sm:p-5"
      onSubmit={(event) => {
        event.preventDefault();
        void copy();
      }}
    >
      <label htmlFor={id} className="font-medium">
        Who is it for?
      </label>
      <p className="text-[0.95rem] leading-snug text-soft">Shown at the top when they open it.</p>
      <div className="mt-2.5 flex flex-wrap gap-2.5">
        <input
          id={id}
          value={name}
          maxLength={60}
          autoComplete="off"
          placeholder="AI Engineer at Acme"
          className="min-h-12 min-w-0 grow basis-52 rounded-xl border border-line bg-surface px-4 placeholder:text-soft"
          onChange={(event) => {
            setName(event.target.value);
            setCopied(false);
            setLink("");
          }}
        />
        <button type="submit" className="btn-main grow sm:grow-0">
          {copied ? <Check size={18} /> : <Link2 size={18} />}
          {copied ? "Copied" : "Copy the link"}
        </button>
      </div>
      {link && (
        <p className="mt-3 select-all break-all text-[0.9rem] leading-snug text-soft" aria-live="polite">
          {link}
        </p>
      )}
    </form>
  );
}
