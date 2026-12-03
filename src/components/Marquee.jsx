import { marquee } from "../constants";

// Decorative strip of the stack; the same list is readable in "What I do".
const Marquee = () => {
  const Row = ({ hidden }) => (
    <ul className="marquee-row" aria-hidden={hidden || undefined}>
      {marquee.map((name, i) => (
        <li key={name} className={i % 4 === 0 ? "text-[#915EFF]" : ""}>
          {name}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        <Row />
        <Row hidden />
      </div>
    </div>
  );
};

export default Marquee;
