const PHONES = [
  {
    src: "/images/exam-score.webp",
    alt: "A student's result: test submitted, 5 out of 5 in the multiple choice part.",
    place: "left-0 top-[11%]",
  },
  {
    src: "/images/exam-teacher.webp",
    alt: "The teacher's live list, showing who has submitted, who is still working and who left the test.",
    place: "right-0 top-[11%]",
  },
  {
    src: "/images/exam-paper.webp",
    alt: "A physics question on a student's phone, with the time left and every answer marked as saved.",
    place: "left-1/2 top-0 z-10 -translate-x-1/2 shadow-[0_24px_50px_-24px_rgb(0_0_0/0.45)]",
  },
];

/** Screenshots of the real app, running with invented students. */
export function ExamPhones() {
  return (
    <figure className="panel overflow-hidden">
      <div className="relative mx-auto aspect-[1/0.86] w-full max-w-[34rem] overflow-hidden px-4 pt-8">
        <div className="relative mx-auto h-full w-[94%]">
          {PHONES.map(({ src, alt, place }) => (
            <div key={src} className={`absolute w-[40%] overflow-hidden rounded-[1.5rem] border border-ink/20 bg-white p-1 ${place}`}>
              <img
                src={src}
                alt={alt}
                width={585}
                height={1170}
                loading="lazy"
                decoding="async"
                className="block w-full rounded-[1.25rem]"
              />
            </div>
          ))}
        </div>
      </div>
      <figcaption className="relative z-20 border-t border-line bg-surface px-5 py-3.5 text-[0.95rem] leading-snug text-soft">
        The real app, with invented students: the result, the test, and what the teacher sees.
      </figcaption>
    </figure>
  );
}
