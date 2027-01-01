import { useState } from "react";
import { Server, ServerOff } from "lucide-react";
import { Stage } from "../world/Stage.tsx";
import { useSpoken } from "../world/useSpoken.ts";
import { useWorld } from "../world/useWorld.ts";
import { HOSPITALS_SHAPE, HospitalsScene, type Part } from "./hospitalsScene.ts";

/** Five hospitals train one model. Visitors can take the server in the middle away. */
export function Hospitals() {
  const [{ part, server }, setNow] = useState<{ part: Part; server: boolean }>({ part: "out", server: true });
  const { live, speak } = useSpoken();
  const { stage, canvas, world } = useWorld(
    (canvas, still) => new HospitalsScene(canvas, still, (part, server) => setNow({ part, server })),
  );

  return (
    <div>
      <Stage
        shape={HOSPITALS_SHAPE}
        stage={stage}
        canvas={canvas}
        label="Five hospitals, each with its own eye scans. Copies of one model travel to them, train there and come back, and the scans stay."
      />
      <div className="panel p-4 sm:p-5">
        <button
          type="button"
          className={`${server ? "btn-main" : "btn-plain"} w-full sm:w-auto`}
          onClick={() => {
            world.current?.switchServer(!server);
            speak();
          }}
        >
          {server ? <ServerOff size={18} /> : <Server size={18} />}
          {server ? "Take the server away" : "Bring the server back"}
        </button>
        <p className="mt-3.5 min-h-[2.8em] leading-snug" aria-live={live}>
          {server ? WITH_SERVER[part] : IN_A_RING[part]}
        </p>
      </div>
    </div>
  );
}

const WITH_SERVER: Record<Part, string> = {
  out: "The same model goes out to five hospitals.",
  training: "Each one trains it on its own scans.",
  back: "Only what it learned comes back. The scans stay.",
  passing: "",
  mixing: "The five versions become one model that knows more than any of them.",
};

const IN_A_RING: Record<Part, string> = {
  ...WITH_SERVER,
  passing: "No server now. They pass what they learned straight to each other.",
  mixing: "It still works, and no single machine can bring it down.",
};
