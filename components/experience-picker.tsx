"use client";

import { useState } from "react";
import { Choice } from "@/components/choice";
import { content } from "@/lib/content";
import { groupExperiences, searchExperiences } from "@/lib/search";

type ExperiencePickerProps = { selectedIds: string[]; onToggle: (id: string) => void };

export function ExperiencePicker({ selectedIds, onToggle }: ExperiencePickerProps) {
  const [query, setQuery] = useState("");
  const found = searchExperiences(content.experiences, query);

  return (
    <div className="flex flex-col gap-6">
      <div className="sticky top-0 z-10 -mx-5 bg-background px-5 py-2 md:-mx-8 md:px-8">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Search experiences"
          placeholder="Search, like “siblings” or “games”"
          autoComplete="off"
          className="h-12 w-full rounded-lg md:max-w-md border border-muted-foreground bg-background px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </div>
      <p role="status" className={found.length > 0 ? "sr-only" : "text-muted-foreground"}>
        {found.length > 0
          ? query.trim() && `${found.length} found`
          : "Nothing matches that. Try a shorter or different word."}
      </p>
      {groupExperiences(found).map(([group, experiences]) => (
        <section key={group} aria-label={group} className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">{group}</h2>
          <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
            {experiences.map(({ id, label }) => (
              <Choice
                key={id}
                label={label}
                selected={selectedIds.includes(id)}
                onTap={() => onToggle(id)}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
