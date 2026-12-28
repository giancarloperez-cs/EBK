"use client";

import { useEffect, useRef } from "react";

/** A page title that screen readers announce when the page changes. */
export function Heading({ children }: { children: React.ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <h1
      ref={heading}
      tabIndex={-1}
      className="text-4xl leading-[1.05] font-bold tracking-tight md:text-5xl text-balance outline-none"
    >
      {children}
    </h1>
  );
}
