export function ChainMark() {
  const letters = ["W", "O", "R", "D"];
  return (
    <div className="flex items-center gap-2" aria-hidden="true">
      {letters.map((letter, index) => (
        <div key={letter} className="flex items-center gap-2">
          <span className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface text-lg font-semibold text-ink">
            {letter}
          </span>
          {index < letters.length - 1 ? (
            <span className="h-px w-4 bg-line" />
          ) : null}
        </div>
      ))}
    </div>
  );
}
