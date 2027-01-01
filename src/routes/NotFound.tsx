import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PageHead } from "../ui/PageHead.tsx";
import { SITE } from "../content/site.ts";

const PAGE = {
  path: "/404",
  title: `Page not found, ${SITE.name}`,
  description: "This address doesn't exist on this site.",
};

export default function NotFound() {
  return (
    <>
      <PageHead page={PAGE} />
      <div className="wrap pb-24 pt-40 sm:pt-48">
        <h1 className="title-xl max-w-3xl">There's nothing at this address</h1>
        <p className="mt-6 max-w-lg text-lg">
          The page may have moved when I rebuilt the site. My work and contact details are one click
          away.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/" className="btn-sun">
            Go to the home page
            <ArrowRight size={18} strokeWidth={2.75} />
          </Link>
          <Link to="/projects" className="btn-plain">
            See my work
          </Link>
        </div>
      </div>
    </>
  );
}
