import { Button } from "@/components/ui/button";
import type { Standing as StandingItem } from "@/lib/areas";

type StandingProps = { items: StandingItem[]; onEdit: () => void };

export function Standing({ items, onEdit }: StandingProps) {
  return (
    <section aria-labelledby="standing-title" className="lg:grid lg:grid-cols-[1fr_2fr] lg:gap-16">
      <div>
        <h2 id="standing-title" className="text-3xl font-bold tracking-tight">
          Where you stand
        </h2>
        <p className="mt-2">
          These four things strengthen your application. This is only based on what you tapped.
        </p>
        <Button variant="ghost" className="mt-1" onClick={onEdit}>
          Change what I tapped
        </Button>
      </div>
      <dl className="mt-4 divide-y lg:mt-0">
        {items.map(({ id, name, missing, text }) => (
          <div key={id} className="py-4 first:pt-1 sm:grid sm:grid-cols-[13rem_1fr] sm:gap-6">
            <dt className="font-semibold">{name}</dt>
            <dd className="mt-1 sm:mt-0">
              {missing && <strong className="font-semibold">Missing. </strong>}
              {text}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
