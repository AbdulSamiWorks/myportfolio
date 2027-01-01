import { useRef, useState } from "react";
import { Wifi, WifiOff } from "lucide-react";
import { Stage } from "../world/Stage.tsx";
import { useSpoken } from "../world/useSpoken.ts";
import { useWorld } from "../world/useWorld.ts";
import { OfflineExam as Exam } from "./offlineExam.ts";
import { OFFLINE_SHAPE, OfflineScene } from "./offlineScene.ts";

interface Report {
  online: boolean;
  answered: number;
  saved: number;
  over: boolean;
  /** Something was waiting when the connection came back. */
  catchingUp: boolean;
}

const START: Report = { online: true, answered: 0, saved: 0, over: false, catchingUp: false };

/** An exam during which visitors can cut the internet. See what happens to the answers. */
export function OfflineExam() {
  const exam = useRef<Exam | null>(null);
  const [report, setReport] = useState(START);
  const cameBack = useRef(false);
  const { live, speak } = useSpoken();
  const { stage, canvas } = useWorld((canvas, still) => {
    const app = new Exam();
    exam.current = app;
    return new OfflineScene(canvas, app, still, () => {
      const waiting = app.answered - app.onServer;
      if (app.online && waiting <= 1) cameBack.current = false;
      const next = { online: app.online, answered: app.answered, saved: app.onServer, over: app.over, catchingUp: cameBack.current };
      // Most steps change nothing that is written down.
      setReport((now) => (Object.keys(next).every((key) => now[key as keyof Report] === next[key as keyof Report]) ? now : next));
    });
  });

  const toggle = () => {
    if (!exam.current) return;
    exam.current.connect(!exam.current.online);
    cameBack.current = exam.current.online;
    speak();
    setReport((now) => ({ ...now, online: exam.current!.online, catchingUp: cameBack.current }));
  };

  return (
    <div>
      <Stage
        shape={OFFLINE_SHAPE}
        stage={stage}
        canvas={canvas}
        label="Three students answer a test on their phones. Each answer crosses a bridge, the internet, to the server. When the bridge is gone, the answers pile up next to the phones and wait."
      />
      <div className="panel p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="button" className={`${report.online ? "btn-main" : "btn-plain"} grow sm:grow-0`} onClick={toggle}>
            {report.online ? <WifiOff size={18} /> : <Wifi size={18} />}
            {report.online ? "Cut the internet" : "Bring it back"}
          </button>
          <dl className="flex grow justify-between gap-4 sm:justify-start sm:gap-7">
            {(
              [
                ["Answered", report.answered],
                ["Saved", report.saved],
                ["Lost", 0],
              ] as const
            ).map(([name, count]) => (
              <div key={name}>
                <dt className="text-[0.88rem] leading-tight text-soft">{name}</dt>
                <dd className="text-[1.25rem] font-semibold leading-tight tabular-nums">{count}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="mt-3.5 min-h-[2.8em] leading-snug" aria-live={live}>
          {story(report)}
        </p>
      </div>
    </div>
  );
}

function story({ online, answered, saved, over, catchingUp }: Report): string {
  const waiting = answered - saved;
  if (over) return "The test is over, and the server has every answer. A new one starts in a moment.";
  if (!online) {
    return waiting > 0
      ? `The students haven't noticed. ${waiting === 1 ? "1 answer waits" : `${waiting} answers wait`} on their phones.`
      : "The internet is gone. Watch where the next answers go.";
  }
  if (catchingUp) return "It's back. Each phone sends its oldest answer first, until the server has them all.";
  return "Every answer goes to the server. The phone keeps its copy until the server says it has it.";
}
