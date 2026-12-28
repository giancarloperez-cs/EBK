"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { makeProgressCode, type SavedChoices } from "@/lib/progress-link";

export function SaveProgress({ choices }: { choices: SavedChoices }) {
  const [open, setOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);
  const [copyFailed, setCopyFailed] = useState(false);
  const link = open ? `${window.location.origin}/#${makeProgressCode(choices)}` : "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopiedLink(link);
      setCopyFailed(false);
    } catch {
      setCopyFailed(true);
    }
  };

  return (
    <section aria-labelledby="save-title" className="flex flex-col gap-3 rounded-xl border p-4">
      <h2 id="save-title" className="text-lg font-semibold">
        Save my progress
      </h2>
      <p className="text-muted-foreground">
        This device remembers you. To switch devices, make a link and keep it somewhere safe.
      </p>
      {open ? (
        <>
          <input
            readOnly
            value={link}
            aria-label="Your progress link"
            onFocus={(event) => event.target.select()}
            className="h-11 w-full rounded-lg border bg-muted px-3 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          <Button className="h-11 text-base" onClick={copy}>
            {copiedLink === link ? "Copied ✓" : "Copy link"}
          </Button>
          <p role="status" className="text-sm text-muted-foreground">
            {copyFailed && "Copying didn’t work. Tap the link above and copy it yourself. "}
            Anyone with this link can see what you picked. It has no name in it. Make a new link
            after you change things.
          </p>
        </>
      ) : (
        <Button variant="outline" className="h-11 text-base" onClick={() => setOpen(true)}>
          Make my link
        </Button>
      )}
    </section>
  );
}
