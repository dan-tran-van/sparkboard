import type { HardwareDesign } from "@/types/design";

type ComponentListProps = {
  components: HardwareDesign["components"];
};

export function ComponentList({ components }: ComponentListProps) {
  if (components.length === 0) return null;

  return (
    <section className="space-y-3">
      <h3 className="text-sm font-semibold">Components</h3>
      <div className="space-y-3">
        {components.map((component) => (
          <div
            key={component.name}
            className="rounded-lg border border-border/60 bg-card px-3 py-3"
          >
            <p className="text-sm font-medium">{component.name}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {component.purpose}
            </p>
            {component.beginnerNote ? (
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Beginner note: {component.beginnerNote}
              </p>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}
