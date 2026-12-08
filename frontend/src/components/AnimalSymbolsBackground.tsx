type AnimalSymbolsBackgroundProps = {
  tone?: "light" | "inverse";
};

const pawTransforms = [
  "translate(100 110) rotate(-18) scale(1.35)",
  "translate(420 75) rotate(16) scale(1.05)",
  "translate(850 150) rotate(30) scale(1.45)",
  "translate(235 445) rotate(12) scale(1.2)",
  "translate(740 575) rotate(-24) scale(1.1)",
];

function Paw({ transform }: { transform: string }) {
  return (
    <g transform={transform}>
      <ellipse cx="18" cy="24" rx="10" ry="15" transform="rotate(-28 18 24)" />
      <ellipse cx="39" cy="8" rx="9" ry="14" transform="rotate(-10 39 8)" />
      <ellipse cx="63" cy="8" rx="9" ry="14" transform="rotate(10 63 8)" />
      <ellipse cx="84" cy="24" rx="10" ry="15" transform="rotate(28 84 24)" />
      <path d="M50 35c-16 0-29 19-26 34 2 10 12 11 26 6 14 5 24 4 26-6 3-15-10-34-26-34Z" />
    </g>
  );
}

export default function AnimalSymbolsBackground({
  tone = "light",
}: AnimalSymbolsBackgroundProps) {
  const color = tone === "inverse" ? "text-white/10" : "text-marrom/10";

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none absolute inset-0 h-full w-full ${color}`}
    >
      <g fill="currentColor">
        {pawTransforms.map((transform) => <Paw key={transform} transform={transform} />)}
      </g>
    </svg>
  );
}
