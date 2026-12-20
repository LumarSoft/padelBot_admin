import { runs } from "@/features/anexo/lib/concepts";

/** Text of the annex with its `**emphasis**` drawn. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {runs(text).map((run, i) =>
        run.strong ? (
          <strong key={i} className="text-chalk font-semibold">
            {run.text}
          </strong>
        ) : (
          <span key={i}>{run.text}</span>
        ),
      )}
    </>
  );
}
