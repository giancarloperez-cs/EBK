import { BigButton, Screen } from "@/components/screen";
import type { RankedTrack } from "@/lib/recommend";

type TracksProps = { rankedTracks: RankedTrack[]; onBack: () => void; onNext: () => void };

export function TracksScreen({ rankedTracks, onBack, onNext }: TracksProps) {
  return (
    <Screen
      title={rankedTracks.length === 1 ? "The track you’re on" : "The tracks you’re on"}
      onBack={onBack}
      footer={<BigButton onClick={onNext}>Get my next move</BigButton>}
    >
      <ol className="flex flex-col gap-4 pb-6">
        {rankedTracks.map(({ track, experiences }) => (
          <li key={track.id} className="flex flex-col gap-3 rounded-xl border p-4">
            <div>
              <h2 className="text-xl font-medium">{track.name}</h2>
              <p className="text-muted-foreground">{track.description}</p>
            </div>
            <div>
              <h3 className="font-medium">Because you tapped</h3>
              <ul className="list-disc pl-5">
                {experiences.map(({ id, label }) => (
                  <li key={id}>{label}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </Screen>
  );
}
