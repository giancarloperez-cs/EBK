import type { Profile } from "@/lib/profile";
import type { Area, Level } from "@/lib/types";

const FILLED: Record<Level, string> = {
  "Not yet": "w-0",
  Started: "w-1/2",
  Strong: "w-full",
};

export function ProfileAreas({ areas, profile }: { areas: Area[]; profile: Profile }) {
  return (
    <ul aria-label="Your profile" className="grid grid-cols-2 gap-x-4 gap-y-3">
      {areas.map(({ id, name }) => (
        <li key={id}>
          <p className="text-sm font-medium">{name}</p>
          <div aria-hidden className="my-1 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className={`h-full rounded-full bg-primary transition-all ${FILLED[profile[id]]}`} />
          </div>
          <p className="text-xs text-muted-foreground">{profile[id]}</p>
        </li>
      ))}
    </ul>
  );
}
