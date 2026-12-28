import type { PickedLine } from "@/lib/recommend";
import { formatDate } from "@/lib/time";
import type { InsiderLine } from "@/lib/types";

export function InsiderLines({ lines }: { lines: PickedLine[] }) {
  return (
    <section aria-labelledby="lines-title">
      <h1
        id="lines-title"
        className="text-[2.75rem] leading-[0.95] font-extrabold tracking-[-0.03em] text-balance sm:text-6xl"
      >
        {lines.length === 1 ? "1 thing" : `${lines.length} things`} nobody told you
      </h1>
      <ol className="mt-7 flex flex-col gap-7">
        {lines.map(({ line, because }) => (
          <li key={line.id}>
            <p className="max-w-[34rem] text-[1.375rem] leading-[1.45] font-medium sm:text-2xl sm:leading-[1.45]">
              <Marked line={line} />
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {because}{" "}
              {line.sourceUrl && line.dateChecked && (
                <a
                  href={line.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 hover:text-foreground"
                >
                  {line.sourceName}, checked {formatDate(line.dateChecked, "short")}
                </a>
              )}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** The line, with its key part highlighted. */
export function Marked({ line }: { line: InsiderLine }) {
  const [before, ...after] = line.text.split(line.mark);
  return (
    <>
      {before}
      <mark className="marker">{line.mark}</mark>
      {after.join(line.mark)}
    </>
  );
}
