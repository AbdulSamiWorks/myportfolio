import React from "react";
import EventsComponent from "../Components/Events/Events";
import Seo from "../Components/Seo/Seo";

const Events: React.FC = () => {
  return (
    <div className="pt-28">
      <Seo
        title="Community & Events"
        description="Hackathons, tech events, and community activities Abdul Sami has taken part in."
        path="/events"
      />
      <EventsComponent />
    </div>
  );
};

export default Events;
