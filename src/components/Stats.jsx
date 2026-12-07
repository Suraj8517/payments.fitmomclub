const STATS = [
  { number: "2lakh+", label: "Lives transformed" },
  { number: "98%", label: "Success rate" },
  { number: "74+", label: "Countries served" },
  { number: "40K+", label: "Members community" },
  { number: "400+", label: "Team members" },
];

const css = `
@keyframes stats-scroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
.stats-track { animation: stats-scroll 35s linear infinite; }
.stats-band:hover .stats-track { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) {
  .stats-track { animation: none; flex-wrap: wrap; justify-content: center; width: 100%; row-gap: 1rem; }
  .stats-dup { display: none; }
}
`;

function Row({ dup = false }) {
  return (
    <ul
      className={"m-0 flex flex-none list-none items-center p-0 " + (dup ? "stats-dup" : "")}
      aria-hidden={dup || undefined}
    >
      {STATS.map((s) => (
        <li key={s.label} className="flex flex-none items-baseline gap-3 pr-10 md:gap-4 md:pr-16">
          <span className="text-[2.25rem] font-black leading-none tracking-[-0.05em] md:text-[3.5rem]">
            {s.number}
          </span>
          <span className="whitespace-nowrap text-sm font-semibold tracking-tight md:text-lg">
            {s.label}
          </span>
          {/* separator */}
          <span className="ml-6 inline-block size-2 flex-none self-center rounded-full bg-black md:ml-10 md:size-2.5" />
        </li>
      ))}
    </ul>
  );
}

export default function Stats() {
  return (
    <section
      aria-label="Fitmom Club in numbers"
      className="stats-band overflow-hidden bg-[#f2d64b] py-4 font-sans text-black md:py-6 md:my-12"
    >
      <style>{css}</style>
      <div className="stats-track flex w-max">
        <Row />
        <Row dup />
      </div>
    </section>
  );
}