import React from "react";
import { motion } from "framer-motion";
import {
  FaGithub,
  FaLinkedin,
  FaTwitter,
  FaGlobe,
  FaMedium,
  FaEnvelope,
} from "react-icons/fa";
import { SiPeerlist } from "react-icons/si";
import Seo from "../Components/Seo/Seo";
import { SITE, SOCIALS } from "../lib/site";

const links = [
  {
    name: "Portfolio",
    url: SOCIALS.website,
    icon: <FaGlobe className="h-6 w-6" />,
    color: "bg-blue-100",
    description: "This website",
  },
  {
    name: "GitHub",
    url: SOCIALS.github,
    icon: <FaGithub className="h-6 w-6" />,
    color: "bg-gray-100",
    description: "Code & repositories",
  },
  {
    name: "LinkedIn",
    url: SOCIALS.linkedin,
    icon: <FaLinkedin className="h-6 w-6" />,
    color: "bg-blue-200",
    description: "Connect professionally",
  },
  {
    name: "Medium",
    url: SOCIALS.medium,
    icon: <FaMedium className="h-6 w-6" />,
    color: "bg-yellow-100",
    description: "Read my articles",
  },
  {
    name: "Twitter / X",
    url: SOCIALS.twitter,
    icon: <FaTwitter className="h-6 w-6" />,
    color: "bg-sky-100",
    description: "Thoughts & updates",
  },
  {
    name: "Peerlist",
    url: SOCIALS.peerlist,
    icon: <SiPeerlist className="h-6 w-6" />,
    color: "bg-green-100",
    description: "Professional profile",
  },
  {
    name: "Email",
    url: `mailto:${SITE.email}`,
    icon: <FaEnvelope className="h-6 w-6" />,
    color: "bg-purple-100",
    description: "Send me a message",
  },
];

const container = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 100 } },
};

const Linktree: React.FC = () => {
  return (
    <div className="font-codefont min-h-screen w-full bg-cream px-4 pb-24 pt-28 md:px-8 md:pt-32">
      <Seo title="Links" description="All of Abdul Sami's links in one place." path="/linktree" />
      <div className="mx-auto w-full max-w-2xl">
        <motion.div className="mb-10 text-center" initial="hidden" animate="visible" variants={container}>
          <motion.div variants={item} className="relative mx-auto mb-6 h-32 w-32">
            <div className="absolute inset-0 translate-x-2 translate-y-2 border-4 border-black bg-sun" />
            <div className="relative h-full w-full overflow-hidden border-4 border-black bg-white">
              <img src={SITE.avatar} alt={SITE.name} className="h-full w-full object-cover" />
            </div>
          </motion.div>
          <motion.h1 variants={item} className="text-4xl font-black">
            {SITE.name}
          </motion.h1>
          <motion.p variants={item} className="mt-2 text-lg text-gray-600">
            {SITE.role}
          </motion.p>
        </motion.div>

        <motion.div className="space-y-5" initial="hidden" animate="visible" variants={container}>
          {links.map((link) => (
            <motion.a
              key={link.name}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              variants={item}
              whileHover={{ x: 4 }}
              className={`flex items-center gap-4 border-4 border-black ${link.color} p-5 transition-shadow hover:shadow-neo-lg`}
            >
              <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center border-2 border-black bg-white">
                {link.icon}
              </span>
              <span className="flex-1 text-left">
                <span className="block text-lg font-bold">{link.name}</span>
                <span className="block text-sm text-gray-700">{link.description}</span>
              </span>
              <span className="text-xl font-black">→</span>
            </motion.a>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default Linktree;
