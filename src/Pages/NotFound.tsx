import React from "react";
import { Link } from "react-router-dom";
import { Home } from "lucide-react";
import Seo from "../Components/Seo/Seo";

const NotFound: React.FC = () => {
  return (
    <div className="font-codefont flex min-h-screen w-full flex-col items-center justify-center bg-cream px-4 text-center">
      <Seo title="Page not found" description="This page doesn't exist." path="/404" />
      <p className="text-[7rem] font-black leading-none md:text-[10rem]">404</p>
      <h1 className="mt-2 text-2xl font-black md:text-3xl">This page wandered off.</h1>
      <p className="mt-3 max-w-md text-gray-600">
        The link may be broken or the page may have moved. Let's get you back on track.
      </p>
      <Link to="/" className="neo-btn mt-8">
        <Home className="h-4 w-4" /> Back home
      </Link>
    </div>
  );
};

export default NotFound;
