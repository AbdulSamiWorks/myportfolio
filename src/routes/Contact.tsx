import { PAGES } from "../content/pages.ts";
import { Islamabad } from "../season/Islamabad.tsx";
import { ContactButtons } from "../ui/ContactButtons.tsx";
import { ContactForm } from "../ui/ContactForm.tsx";
import { PageHead } from "../ui/PageHead.tsx";

export default function Contact() {
  return (
    <>
      <PageHead page={PAGES.contact} />
      <Islamabad>
        <div className="wrap grid items-start gap-x-14 gap-y-10 pt-32 sm:pt-40 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <h1 className="title-xl">Let's talk</h1>
            <p className="mb-8 mt-5 max-w-md text-lg opacity-80">
              A role, a project or a research idea: tell me about it. Two lines are enough.
            </p>
            <ContactButtons />
          </div>
          <ContactForm />
        </div>
      </Islamabad>
    </>
  );
}
