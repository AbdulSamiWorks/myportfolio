import { useEffect, useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import { wantsStill } from "../season/store.ts";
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
    if (wantsStill()) {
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
    <div ref={holder} className="panel overflow-hidden">
      <div className="flex flex-wrap gap-2 border-b border-line p-4 sm:p-5">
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

      <div className="p-4 sm:p-5">
        <p className="mb-2.5 text-[0.95rem] text-soft">The four closest passages in the law</p>
        <ul className="grid grid-cols-2 gap-2 xs:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
          {current.passages.map((passage, index) => (
            <li
              key={passage.where}
              className={`relative rounded-lg border px-3 pb-2.5 pt-2 transition-all duration-500 ${
                step < 2 ? "border-line" : passage.used ? "border-accent bg-tint" : "border-dashed border-line text-soft"
              }`}
              style={{
                opacity: step >= 1 ? 1 : 0,
                transform: step >= 1 ? "none" : "translateY(8px)",
                transitionDelay: step === 1 ? `${index * 110}ms` : "0ms",
              }}
            >
              <span className="block text-[0.84rem] font-medium leading-tight">{passage.where}</span>
              <span className="mt-1 block text-[0.84rem] leading-tight text-soft">{passage.about}</span>
              {step >= 2 && passage.used && (
                <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-white">
                  <Check size={12} strokeWidth={3} />
                </span>
              )}
            </li>
          ))}
        </ul>

        <div
          className="mt-4 rounded-xl bg-tint p-4 transition-all duration-500 sm:p-5"
          style={{ opacity: step >= 3 ? 1 : 0, transform: step >= 3 ? "none" : "translateY(6px)" }}
        >
          <div lang={language} dir={language === "ur" ? "rtl" : "ltr"}>
            <p
              className={
                language === "ur"
                  ? "font-urdu text-[1.12rem] leading-[2.35]"
                  : "text-[1.06rem] leading-relaxed"
              }
            >
              {current.answer[language]}
            </p>
            <p
              className={`mt-3 inline-block rounded-lg border border-line bg-surface px-3 ${
                language === "ur" ? "font-urdu py-0.5 leading-[2.2]" : "py-1.5 text-[0.9rem] font-medium leading-tight"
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
        <p className="mt-3.5 text-[0.88rem] leading-snug text-soft">
          Real test questions, with answers written for this page. Not legal advice.
        </p>
      </div>
    </div>
  );
}
