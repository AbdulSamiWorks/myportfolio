import { useState } from "react";
import { Search, SearchX } from "lucide-react";
import { Stage } from "../world/Stage.tsx";
import { useSpoken } from "../world/useSpoken.ts";
import { useWorld } from "../world/useWorld.ts";
import { SOURCED_SHAPE, SourcedScene, type Part } from "./sourcedScene.ts";

/** An assistant that names its source, and what it would be without the search. */
export function SourcedAnswer() {
  const [{ part, withSearch }, setNow] = useState<{ part: Part; withSearch: boolean }>({ part: "asking", withSearch: true });
  const [on, setOn] = useState(true);
  const { live, speak } = useSpoken();
  const { stage, canvas, world } = useWorld(
    (canvas, still) => new SourcedScene(canvas, still, (part, withSearch) => setNow({ part, withSearch })),
  );

  const toggle = () => {
    world.current?.switchSearch(!on);
    setOn(!on);
    speak();
  };

  return (
    <div>
      <Stage
        shape={SOURCED_SHAPE}
        stage={stage}
        canvas={canvas}
        label="A question goes to the search, which finds the four closest passages in the documents. They go to the AI model, and the answer points back to the page it came from."
      />
      <div className="panel p-4 sm:p-5">
        <button type="button" className={`${on ? "btn-main" : "btn-plain"} w-full sm:w-auto`} onClick={toggle}>
          {on ? <SearchX size={18} /> : <Search size={18} />}
          {on ? "Take the search away" : "Give the search back"}
        </button>
        <p className="mt-3.5 min-h-[2.8em] leading-snug" aria-live={live}>
          {withSearch ? WITH[part] : WITHOUT[part]}
        </p>
      </div>
    </div>
  );
}

const WITH: Record<Part, string> = {
  asking: "Someone asks a question.",
  searching: "It doesn't answer yet. First it looks for the passages that fit best.",
  handing: "The four closest ones go to the model, together with the question.",
  thinking: "The model writes from those four passages, and from nothing else.",
  answering: "The model writes from those four passages, and from nothing else.",
  showing: "The answer names the page it came from, so anyone can check it.",
};

const WITHOUT: Record<Part, string> = {
  ...WITH,
  asking: "No search this time. The question goes straight to the model.",
  thinking: "The model has to answer from memory.",
  answering: "The model has to answer from memory.",
  showing: "It sounds just as sure, but there is no source to check. That is why I built the search first.",
};
