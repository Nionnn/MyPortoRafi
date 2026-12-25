type SectionHeadingProps = {
  number: string;
  label: string;
  title: string;
  accent: string;
};

function Words({ text }: { text: string }) {
  return text.split(" ").map((word, index) => (
    <span key={index}>
      {index !== 0 && " "}
      <span className="title-word">{word}</span>
    </span>
  ));
}

export default function SectionHeading({
  number, label, title, accent,
}: SectionHeadingProps) {
  return (
    <header className="section-heading">
      <p className="section-label">
        <span className="section-number">{number}</span>
        {label}
      </p>
      <h2 className="section-title" aria-label={`${title} ${accent}`}>
        <Words text={title} />{" "}
        <span className="accent"><Words text={accent} /></span>
      </h2>
    </header>
  );
}
