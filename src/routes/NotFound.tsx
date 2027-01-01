import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PageHead } from "../ui/PageHead.tsx";
import { NOT_FOUND } from "../content/pages.ts";

export default function NotFound() {
  return (
    <>
      <PageHead page={NOT_FOUND} />
      <div className="wrap pb-16 pt-32 sm:pb-24 sm:pt-48">
        <h1 className="title-xl max-w-3xl">There's nothing at this address</h1>
        <p className="mt-5 max-w-lg text-lg text-soft">
          The page may have moved when I rebuilt the site. My work and contact details are one click
          away.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/" className="btn-main">
            Go to the home page
            <ArrowRight size={17} />
          </Link>
          <Link to="/projects" className="btn-plain">
            See my work
          </Link>
        </div>
      </div>
    </>
  );
}
