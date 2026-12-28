"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

type ScreenProps = {
  title: string;
  tag?: string;
  onBack?: () => void;
  /** Stays at the top while the page scrolls. */
  pinned?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
};

/** The frame every screen shares: back button, title, content, bottom area. */
export function Screen({ title, tag, onBack, pinned, children, footer }: ScreenProps) {
  const heading = useRef<HTMLHeadingElement>(null);

  // A new screen starts at the top, and screen readers announce its title.
  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 pt-3">
      <div className="flex min-h-11 items-center justify-between">
        {onBack ? (
          <Button variant="ghost" className="-ml-3 h-11 px-3 text-base" onClick={onBack}>
            ← Back
          </Button>
        ) : (
          <span />
        )}
        <Tag text={tag} />
      </div>
      <h1
        ref={heading}
        tabIndex={-1}
        className="mt-2 mb-4 text-3xl font-semibold tracking-tight text-balance outline-none"
      >
        {title}
      </h1>
      {pinned && <div className="sticky top-0 z-10 -mx-5 bg-background px-5 py-2">{pinned}</div>}
      <div className="flex flex-1 flex-col gap-6 pt-2 pb-6">{children}</div>
      {footer && (
        <div className="sticky bottom-0 z-10 -mx-5 flex flex-col gap-3 border-t bg-background px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {footer}
        </div>
      )}
    </main>
  );
}

export function BigButton(props: React.ComponentProps<typeof Button>) {
  return <Button className="h-12 w-full text-base" {...props} />;
}

/** The small SAMPLE label. Shows nothing for real content. */
export function Tag({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <span className="rounded-full border px-2 py-0.5 text-xs font-medium text-muted-foreground">
      {text}
    </span>
  );
}
