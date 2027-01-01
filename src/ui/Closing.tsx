import { Islamabad } from "../season/Islamabad.tsx";
import { ContactButtons } from "./ContactButtons.tsx";
import { useSide } from "./side.ts";

/** The end of every page: how to reach him, above his city as it is right now. */
export function Closing() {
  const { closing } = useSide();
  return (
    <section aria-label="Contact" className="border-t border-line">
      <Islamabad>
        <div className="wrap pt-16 sm:pt-20">
          <h2 className="title-lg max-w-2xl">{closing.title}</h2>
          <p className="mb-7 mt-3 max-w-xl text-lg opacity-80">{closing.text}</p>
          <ContactButtons />
        </div>
      </Islamabad>
    </section>
  );
}
