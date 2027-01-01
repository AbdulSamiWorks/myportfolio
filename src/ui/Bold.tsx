/** Shows **words in stars** in bold, so the content files stay plain text. */
export function Bold({ children }: { children: string }) {
  return children.split("**").map((part, index) =>
    index % 2 === 1 ? (
      <strong key={index} className="font-bold">
        {part}
      </strong>
    ) : (
      part
    ),
  );
}
