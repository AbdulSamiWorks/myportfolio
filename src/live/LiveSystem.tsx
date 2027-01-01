import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUp, Database, Pause, Play, ServerCrash, Users } from "lucide-react";
import { ask, getReady, open } from "../ask/load.ts";
import type { Reply } from "../ask/search.ts";
import { handOver, isJobPost } from "../match/handover.ts";
import { wantsStill } from "../season/store.ts";
import { Stage as WorldStage } from "../world/Stage.tsx";
import { SHAPE } from "./plan.ts";
import type { Report } from "./scene.ts";
import { SERVER_COUNT, type Stage } from "./simulation.ts";
import { useSystem } from "./useSystem.ts";

const EXAMPLES = ["Have you shipped LLM apps?", "How do you test AI answers?", "What if a server dies?", "Why should we hire you?"];

const LEGEND = [
  ["A question", "bg-ink"],
  ["An answer", "bg-good"],
  ["Yours", "bg-accent ring-2 ring-accent/25"],
] as const;

/** An answer with its links can be this much taller than the empty card. */
const ROOM_FOR_ANSWER = 76;
/** A little air below a card that won't grow any more. */
const AIR = 12;
/** The bar at the top of the page, with a little air. */
const HEADER = 88;

/** Topics of the visitor start here, far away from those of the crowd. */
const MY_TOPICS = 1000;

interface Asked {
  question: string;
  /** Null while the search is still loading. */
  reply: Reply | null;
  /** Its number in the system, or null when nothing moves. */
  id: number | null;
}

/**
 * An AI app, seen from above. Visitors ask it something, follow their question through
 * the load balancer, a server, the cache, the search and the model, and can try to break
 * it. The search behind it is real (src/ask/). The crowd and the model are simulated.
 */
export function LiveSystem() {
  const { stage, canvas, layout, report, paused, setPaused, change, send } = useSystem();
  const [asked, setAsked] = useState<Asked | null>(null);
  const [broken, setBroken] = useState(false);
  const turn = useRef(0);
  const card = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  /** The picture can be above the screen, or the answer below it. This brings them together. */
  const bringIntoView = (room = ROOM_FOR_ANSWER) => {
    const above = HEADER - stage.current!.getBoundingClientRect().top;
    const below = card.current!.getBoundingClientRect().bottom + room - window.innerHeight;
    if (below > 0 && above < 0) window.scrollBy({ top: Math.min(below, -above) });
    if (above > 0 && below < 0) window.scrollBy({ top: -Math.min(above, -below) });
  };

  const show = async (question: string, find: () => Promise<Reply>) => {
    const mine = ++turn.current;
    setBroken(false);
    setAsked({ question, reply: null, id: null });
    bringIntoView();
    const reply = await find().catch(() => null);
    if (turn.current !== mine) return;
    if (!reply) {
      setAsked({ question, id: null, reply: OFFLINE });
      return;
    }
    setAsked({ question, reply, id: send(topicOf(question, reply), reply.found) });
  };

  /** One of the questions on the buttons. Words alone get these right, so nobody waits for the rest. */
  const askExample = (question: string) =>
    void show(question, async () => ({ ...(await ask(question, 0)), others: [] }));

  const submit = (text: string) => {
    const question = text.trim();
    if (question === "") return;
    if (isJobPost(question)) {
      handOver(question);
      navigate({ hash: "match" });
      return;
    }
    void show(question, () => ask(question));
  };

  const breakIt = (act: Parameters<typeof change>[0]) => {
    bringIntoView(AIR);
    setBroken(true);
    change(act);
  };

  return (
    <section id="demo" aria-label="A live AI system. Ask it something, then try to break it.">
      <WorldStage
        shape={SHAPE}
        stage={stage}
        canvas={canvas}
        label="Questions travel from people's phones through a load balancer, three servers, a cache, a search and an AI model, and the answers travel back."
        className="-mx-5 sm:mx-0 xl:-ml-4 xl:-mr-12"
      >
        {layout?.servers.map((box, index) => (
          <button
            key={index}
            type="button"
            disabled={!report?.up[index]}
            aria-label={report?.up[index] === false ? `Server ${index + 1} is restarting` : `Crash server ${index + 1}`}
            title={report?.up[index] === false ? "Restarting" : `Crash server ${index + 1}`}
            onClick={() => breakIt((app) => app.crash(index))}
            className="absolute cursor-pointer rounded-xl disabled:cursor-default"
            style={{ left: box.x, top: box.y, width: box.width, height: box.height }}
          />
        ))}
        <button
          type="button"
          className="absolute right-5 top-0 flex h-10 w-10 items-center justify-center rounded-lg text-soft hover:text-ink sm:right-0"
          aria-label={paused ? "Play" : "Pause"}
          title={paused ? "Play" : "Pause"}
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? <Play size={17} /> : <Pause size={17} />}
        </button>
      </WorldStage>

      <div className="relative mx-auto max-w-[38rem]">
        <AskBox onAsk={submit} />
        <div ref={card} className="panel mt-3 flex min-h-[8.6rem] flex-col px-4 py-3.5 sm:px-5 sm:py-4" aria-live="polite">
          {broken && report ? (
            <p className="leading-snug">{story(report)}</p>
          ) : asked ? (
            <Answer
              asked={asked}
              report={report}
              onAgain={() => void show(asked.question, () => ask(asked.question))}
              onOther={(id, title) => void show(title, () => open(id))}
              // A long answer can be taller than the room that was made for it.
              onShown={() => bringIntoView(AIR)}
            />
          ) : (
            <>
              <p className="leading-snug">
                <strong>This is an AI app from the inside.</strong> Ask me something and follow your question through it.
                Or tap a server to crash it, and see who notices.
              </p>
              <ul className="mt-auto flex flex-wrap gap-x-5 gap-y-1 pt-3 text-[0.9rem] text-soft">
                {LEGEND.map(([name, color]) => (
                  <li key={name} className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
                    {name}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-2" role="group" aria-label="Questions to try">
          {EXAMPLES.map((question) => (
            <button
              key={question}
              type="button"
              className="chip rounded-xl py-2 text-left"
              onPointerDown={getReady}
              onClick={() => askExample(question)}
            >
              {question}
            </button>
          ))}
        </div>

        <div className="mt-2.5 flex flex-wrap gap-2" role="group" aria-label="Try to break it">
          <button
            type="button"
            className="chip grow justify-center"
            onClick={() => breakIt((app) => app.crash(Math.max(0, app.servers.findIndex(({ up }) => up))))}
          >
            <ServerCrash size={17} className="hidden sm:block" />
            Crash a server
          </button>
          <button
            type="button"
            className="chip grow justify-center"
            aria-pressed={report?.rushing ?? false}
            onClick={() => breakIt((app) => app.rush())}
          >
            <Users size={17} className="hidden sm:block" />
            Send a rush
          </button>
          <button
            type="button"
            className="chip grow justify-center"
            onClick={() => breakIt((app) => app.switchCache(!app.cacheOn))}
          >
            <Database size={17} className="hidden sm:block" />
            Cache {report?.cacheOn === false ? "on" : "off"}
          </button>
        </div>
        <p className="mt-3 text-[0.88rem] leading-snug text-soft">
          The search is real and runs in your browser. The crowd and the model are simulated.
        </p>
      </div>
    </section>
  );
}

function AskBox({ onAsk }: { onAsk: (question: string) => void }) {
  const [text, setText] = useState("");
  const box = useRef<HTMLInputElement>(null);
  const id = useId();
  return (
    <form
      className="relative"
      onSubmit={(event) => {
        event.preventDefault();
        if (text.trim() === "") {
          box.current?.focus();
          return;
        }
        onAsk(text);
        setText("");
        // On a phone the keyboard would cover the picture.
        if (window.matchMedia("(pointer: coarse)").matches) box.current?.blur();
      }}
    >
      <label htmlFor={id} className="sr-only">
        Ask me anything
      </label>
      <input
        id={id}
        ref={box}
        value={text}
        autoComplete="off"
        enterKeyHint="send"
        placeholder="Ask me an interview question"
        className="h-14 w-full rounded-2xl border border-line bg-surface pl-5 pr-16 text-[1.05rem] shadow-[0_18px_40px_-28px_rgb(0_0_0/0.5)] placeholder:text-soft"
        onFocus={getReady}
        onChange={(event) => setText(event.target.value)}
        onPaste={(event) => {
          const pasted = event.clipboardData.getData("text");
          if (!isJobPost(pasted)) return;
          event.preventDefault();
          onAsk(pasted);
        }}
      />
      <button
        type="submit"
        aria-label="Ask"
        title="Ask"
        className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-white transition-colors hover:bg-ink"
      >
        <ArrowUp size={20} />
      </button>
    </form>
  );
}

function Answer({
  asked: { question, reply, id },
  report,
  onAgain,
  onOther,
  onShown,
}: {
  asked: Asked;
  report: Report | null;
  onAgain: () => void;
  onOther: (id: string, title: string) => void;
  onShown: () => void;
}) {
  const outcome = id !== null && report?.outcome?.id === id ? report.outcome : null;
  const onItsWay = reply === null || (id !== null && !outcome);
  const asked = <p className="text-[0.95rem] leading-snug text-soft">{question}</p>;

  if (onItsWay) {
    return (
      <>
        {asked}
        <p className="mt-1.5 leading-snug">{report?.mine && report.mine.id === id ? whereIs(report.mine) : "One moment."}</p>
      </>
    );
  }
  if (outcome?.lost) {
    return (
      <>
        {asked}
        <p className="mt-1.5 leading-snug">Your question got lost, because no server was there to take it. That is what an outage looks like.</p>
        <button type="button" className="chip mt-3 self-start" onClick={onAgain}>
          Ask it again
        </button>
      </>
    );
  }
  return (
    <Arrives key={`${question} ${id}`} onShown={onShown}>
      {asked}
      <p className="mt-1.5 leading-snug">
        {reply.how === "unsure" && <span className="text-soft">The closest thing I have: </span>}
        {reply.text}
      </p>
      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.95rem]">
        {reply.source && <Source {...reply.source} />}
        {outcome && (
          <span className="text-soft">
            {(outcome.wait / 1000).toFixed(1)} s{outcome.remembered && ", from the cache"}
          </span>
        )}
      </p>
      {reply.others.length > 0 && (
        <p className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 border-t border-line pt-2.5 text-[0.95rem] text-soft">
          Did you mean
          {reply.others.map(({ id, title }) => (
            <button key={id} type="button" className="link text-ink" onClick={() => onOther(id, title)}>
              {title}
            </button>
          ))}
        </p>
      )}
    </Arrives>
  );
}

/** Fades in once, so it is clear that something new is there. */
function Arrives({ onShown, children }: { onShown: () => void; children: ReactNode }) {
  const holder = useRef<HTMLDivElement>(null);
  const shown = useRef(onShown);
  useEffect(() => {
    shown.current();
    if (wantsStill()) return;
    holder.current?.animate(
      [
        { opacity: 0, transform: "translateY(5px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 260, easing: "ease-out" },
    );
  }, []);
  return <div ref={holder}>{children}</div>;
}

function Source({ label, href }: { label: string; href: string }) {
  const inside = (
    <>
      {label}
      <ArrowRight size={15} className="shrink-0" />
    </>
  );
  const look = "link inline-flex items-center gap-1";
  if (href.startsWith("/") && !href.endsWith(".pdf")) {
    return (
      <Link to={href} className={look}>
        {inside}
      </Link>
    );
  }
  return (
    <a href={href} {...(href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })} className={look}>
      {inside}
    </a>
  );
}

const OFFLINE: Reply = {
  text: "The search didn't load. Check your connection and ask again.",
  source: null,
  how: "unknown",
  found: [],
  others: [],
};

/** The same answer again has the same number, so the cache knows it. */
function topicOf(question: string, { found, how }: Reply): number {
  const name = how === "unknown" ? question : found[0];
  return MY_TOPICS + [...name].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 100_003, 7);
}

/** What is happening to the visitor's question right now. */
function whereIs({ stage, server }: { stage: Stage; server: number }): string {
  switch (stage) {
    case "arriving":
      return "Your question is on its way in.";
    case "queued":
      return "Every server is busy. It has to wait.";
    case "sent":
    case "working":
      return `The load balancer picked server ${server + 1}.`;
    case "asking":
      return "Did someone ask this before? The cache would know.";
    case "missing":
      return "Nobody did. On to the search.";
    case "searching":
      return "The search finds the pages that fit best.";
    case "found":
      return "They go to the model, together with your question.";
    case "waiting":
      return "The model is busy. It has to wait in line.";
    case "thinking":
      return "The model writes the answer.";
    case "bounced":
      return "That server just crashed. The load balancer tries another one.";
    default:
      return "And back to you.";
  }
}

/** What is going on after someone tried to break it, in one or two plain sentences. */
function story({ up, lost, cacheOn, rushing, typical }: Report): string {
  const down = up.flatMap((isUp, index) => (isUp ? [] : [index + 1]));
  const questions = lost === 1 ? "1 question is" : `${lost} questions are`;
  const wait = typical > 0 ? ` A usual answer takes ${(typical / 1000).toFixed(1)} s right now.` : "";
  if (down.length === SERVER_COUNT) return `You did it, all three are down. ${questions} lost. Now watch: they restart by themselves.`;
  if (down.length > 0) {
    const names = down.length === 1 ? `Server ${down[0]} is` : `Servers ${down.join(" and ")} are`;
    return `${names} down. The load balancer noticed, and sends everyone to ${down.length === 1 ? "the other two" : "the one that is left"}.${wait}`;
  }
  if (rushing) {
    return cacheOn
      ? `Almost four times the people. The cache knows most of the answers, so the model can keep up.${wait}`
      : `A rush without a cache. Every question needs the model, so a crowd builds at the door.${wait}`;
  }
  if (!cacheOn) return `Now every question needs the model, even one it has just answered.${wait} Send a rush and see.`;
  return lost > 0
    ? `It repaired itself. ${questions} lost in total.${wait}`
    : `It repaired itself, and not one question got lost.${wait} Try a rush with the cache off.`;
}
