type DesignNotesProps = {
  assumptions: string[];
  nextSteps: string[];
};

export function DesignNotes({ assumptions, nextSteps }: DesignNotesProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {assumptions.length > 0 ? (
        <section className="space-y-3">
          <h3 className="text-sm font-semibold">Assumptions</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted-foreground">
            {assumptions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {nextSteps.length > 0 ? (
        <section className="space-y-3">
          <h3 className="text-sm font-semibold">Next steps</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted-foreground">
            {nextSteps.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
