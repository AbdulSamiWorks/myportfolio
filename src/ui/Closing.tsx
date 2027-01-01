import { Islamabad } from "../season/Islamabad.tsx";
import { ContactButtons } from "./ContactButtons.tsx";

/** The end of every page: how to reach him, above his city as it is right now. */
export function Closing() {
  return (
    <section aria-label="Contact" className="border-t-4 border-ink">
      <Islamabad>
        <div className="wrap pt-16 sm:pt-20">
          <h2 className="title-lg max-w-3xl">Have a problem that AI should solve?</h2>
          <p className="mb-7 mt-4 max-w-xl text-lg">
            A role, a project or a research idea: tell me about it. Two lines are enough.
          </p>
          <ContactButtons />
        </div>
      </Islamabad>
    </section>
  );
}
