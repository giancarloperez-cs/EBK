"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

type ScreenProps = {
  title: string;
  onBack?: () => void;
  children?: React.ReactNode;
  footer: React.ReactNode;
};

/** The frame every screen shares: back button, title, content, bottom buttons. */
export function Screen({ title, onBack, children, footer }: ScreenProps) {
  const heading = useRef<HTMLHeadingElement>(null);

  // A new screen starts at the top, and screen readers announce its title.
  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 pt-4">
      <div className="h-11">
        {onBack && (
          <Button variant="ghost" className="-ml-3 h-11 px-3 text-base" onClick={onBack}>
            ← Back
          </Button>
        )}
      </div>
      <h1
        ref={heading}
        tabIndex={-1}
        className="text-3xl font-semibold tracking-tight text-balance outline-none"
      >
        {title}
      </h1>
      <div className="flex flex-1 flex-col gap-6">{children}</div>
      <div className="sticky bottom-0 -mx-5 flex flex-col gap-3 border-t bg-background px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {footer}
      </div>
    </main>
  );
}

export function BigButton(props: React.ComponentProps<typeof Button>) {
  return <Button className="h-12 w-full text-base" {...props} />;
}
