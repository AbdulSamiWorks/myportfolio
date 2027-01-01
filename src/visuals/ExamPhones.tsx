const PHONES = [
  {
    src: "/images/exam-left.webp",
    alt: "A red screen: You left the test. Exits used: 1 of 1 allowed. The timer did not stop.",
    place: "left-0 top-[9%] -rotate-6",
  },
  {
    src: "/images/exam-teacher.webp",
    alt: "The teacher's live list, showing who has submitted, who is still working and who left the test.",
    place: "right-0 top-[9%] rotate-6",
  },
  {
    src: "/images/exam-paper.webp",
    alt: "A physics question on a student's phone, with the time left and every answer marked as saved.",
    place: "left-1/2 top-0 z-10 -translate-x-1/2",
  },
];

/** Screenshots of the real app, running with invented students. */
export function ExamPhones() {
  return (
    <figure className="sheet flex h-full flex-col bg-cream">
      <div className="relative mx-auto aspect-[1/0.93] w-full max-w-[34rem] flex-1 overflow-hidden px-2 pt-6">
        <div className="relative mx-auto h-full w-[92%]">
          {PHONES.map(({ src, alt, place }) => (
            <div
              key={src}
              className={`absolute w-[41%] overflow-hidden rounded-[1.4rem] border-[5px] border-ink bg-ink ${place}`}
            >
              <img
                src={src}
                alt={alt}
                width={585}
                height={1170}
                loading="lazy"
                decoding="async"
                className="block w-full rounded-[1rem]"
              />
            </div>
          ))}
        </div>
      </div>
      <figcaption className="border-t-4 border-ink bg-white px-4 py-3 text-[0.95rem] leading-snug">
        The real app, with invented students. Left: a student switched apps. Right: what the teacher
        sees.
      </figcaption>
    </figure>
  );
}
