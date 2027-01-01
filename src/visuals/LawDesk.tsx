import { useEffect, useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import { useSeen } from "../ui/useSeen.ts";

type Language = "en" | "ur";

interface Case {
  id: string;
  /** Both questions come from the set the assistant was tested on. */
  question: string;
  passages: { where: string; about: string; used?: boolean }[];
  source: Record<Language, ReactNode>;
  answer: Record<Language, ReactNode>;
}

/** Keeps "489-F" in reading order inside right-to-left text. */
const ltr = (text: string) => <bdi dir="ltr">{text}</bdi>;

const CASES: Case[] = [
  {
    id: "cheque",
    question: "Cheque bounced, what's the punishment for the issuer?",
    passages: [
      { where: "Penal Code 420", about: "Cheating" },
      { where: "Penal Code 489-F", about: "Dishonestly issuing a cheque", used: true },
      { where: "Penal Code 406", about: "Breach of trust" },
      { where: "Penal Code 415", about: "What cheating means" },
    ],
    source: {
      en: "Pakistan Penal Code, Section 489-F",
      ur: <>تعزیراتِ پاکستان، دفعہ {ltr("489-F")}</>,
    },
    answer: {
      en: "Up to three years in prison, a fine, or both. It applies when someone dishonestly gives a cheque to repay a loan or meet an obligation, and the bank refuses it.",
      ur: "تین سال تک قید، جرمانہ، یا دونوں۔ یہ اُس وقت لاگو ہوتا ہے جب کوئی قرض یا ذمہ داری کی ادائیگی کے لیے بددیانتی سے چیک دے اور بینک اسے مسترد کر دے۔",
    },
  },
  {
    id: "arrest",
    question: "What are my rights if I'm wrongly arrested?",
    passages: [
      { where: "Constitution, 10", about: "Arrest and detention", used: true },
      { where: "Constitution, 9", about: "Security of person" },
      { where: "Constitution, 10A", about: "Fair trial" },
      { where: "Criminal Procedure 61", about: "The 24-hour limit" },
    ],
    source: {
      en: "Constitution of Pakistan, Article 10",
      ur: <>آئینِ پاکستان، آرٹیکل {ltr("10")}</>,
    },
    answer: {
      en: "The police must tell you why you were arrested. You may consult a lawyer of your choice. You must be brought before a magistrate within 24 hours.",
      ur: (
        <>
          پولیس کو بتانا ہو گا کہ آپ کو کیوں گرفتار کیا گیا۔ آپ اپنی پسند کے وکیل سے مشورہ کر سکتے ہیں۔ آپ کو {ltr("24")} گھنٹے
          کے اندر مجسٹریٹ کے سامنے پیش کرنا لازمی ہے۔
        </>
      ),
    },
  },
];

/** Shows how the assistant works: find the closest passages, answer from one, cite it. */
export function LawDesk() {
  const [holder, seen] = useSeen<HTMLDivElement>();
  const [chosen, setChosen] = useState(0);
  const [language, setLanguage] = useState<Language>("en");
  const [step, setStep] = useState(0);
  const current = CASES[chosen];

  useEffect(() => {
    if (!seen) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStep(3);
      return;
    }
    setStep(0);
    const timers = [
      window.setTimeout(() => setStep(1), 350),
      window.setTimeout(() => setStep(2), 1250),
      window.setTimeout(() => setStep(3), 2000),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, [seen, chosen]);

  return (
    <div ref={holder} className="sheet flex h-full flex-col">
      <div className="flex flex-wrap gap-2 border-b-4 border-ink p-3 sm:p-4">
        {CASES.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className="chip text-left"
            aria-pressed={index === chosen}
            onClick={() => setChosen(index)}
          >
            {item.question}
          </button>
        ))}
      </div>

      <div className="flex-1 p-3 sm:p-4">
        <p className="mb-2 text-[0.95rem] font-bold">The four closest passages in the law</p>
        <ul className="grid grid-cols-2 gap-2 xs:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
          {current.passages.map((passage, index) => (
            <li
              key={passage.where}
              className="relative border-[3px] border-ink px-2.5 pb-2.5 pt-2 transition-all duration-500"
              style={{
                background: step >= 2 && passage.used ? "#FACC15" : "#FFFFFF",
                opacity: step >= 1 ? (step >= 2 && !passage.used ? 0.5 : 1) : 0,
                transform: step >= 1 ? "none" : "translateY(14px) rotate(-3deg)",
                transitionDelay: step === 1 ? `${index * 110}ms` : "0ms",
              }}
            >
              <span className="block text-[0.82rem] font-bold leading-tight">{passage.where}</span>
              <span className="mt-1 block text-[0.82rem] leading-tight">{passage.about}</span>
              {step >= 2 && passage.used && (
                <span className="absolute -right-2.5 -top-2.5 flex h-6 w-6 items-center justify-center rounded-full border-[3px] border-ink bg-leaf">
                  <Check size={13} strokeWidth={4} />
                </span>
              )}
            </li>
          ))}
        </ul>

        <div
          className="mt-4 border-4 border-ink bg-leaf p-3.5 transition-all duration-500 sm:p-4"
          style={{ opacity: step >= 3 ? 1 : 0, transform: step >= 3 ? "none" : "translateY(10px)" }}
        >
          <div lang={language} dir={language === "ur" ? "rtl" : "ltr"}>
            <p
              className={
                language === "ur"
                  ? "font-urdu text-[1.12rem] leading-[2.35]"
                  : "text-[1.05rem] font-medium leading-snug"
              }
            >
              {current.answer[language]}
            </p>
            <p
              className={`mt-3 inline-block border-[3px] border-ink bg-white px-2.5 ${
                language === "ur" ? "font-urdu py-0.5 leading-[2.2]" : "py-1 text-[0.9rem] font-bold leading-tight"
              }`}
            >
              {current.source[language]}
            </p>
          </div>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              className="chip min-h-9 py-1"
              aria-pressed={language === "en"}
              onClick={() => setLanguage("en")}
            >
              English
            </button>
            <button
              type="button"
              lang="ur"
              className="chip min-h-9 py-1 [font-family:system-ui]"
              aria-pressed={language === "ur"}
              onClick={() => setLanguage("ur")}
            >
              اردو
            </button>
          </div>
        </div>
        <p className="mt-3 text-[0.85rem] leading-snug text-ink/75">
          Real test questions, with answers written for this page. Not legal advice.
        </p>
      </div>
    </div>
  );
}
