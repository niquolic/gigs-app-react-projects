"use client";

import { Children, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Button from "./button";
import Icon from "./line-icon";

type CarouselProps = {
  /** Says what the slides are about, to those who cannot see them. */
  label: string;
  labels: { previous: string; next: string };
  /** One slide each. They all take the height of the tallest one. */
  children: ReactNode;
};

/** Slides seen one at a time. The browser scrolls them, so a finger works as well as the buttons. It never moves alone. */
export default function Carousel({ label, labels, children }: CarouselProps) {
  const track = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);
  const slides = Children.toArray(children);

  /** After the last slide comes the first one. */
  function show(index: number) {
    const list = track.current;
    list?.scrollTo({ left: ((index + slides.length) % slides.length) * list.clientWidth });
  }

  function handleKeyDown(event: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    show(current + step);
  }

  return (
    <div role="group" aria-label={label}>
      <ul
        ref={track}
        tabIndex={0}
        aria-label={label}
        className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] motion-reduce:scroll-auto"
        onKeyDown={handleKeyDown}
        onScroll={({ currentTarget: { scrollLeft, clientWidth } }) => { if (clientWidth) setCurrent(Math.round(scrollLeft / clientWidth)); }}
      >
        {slides.map((slide, index) => <li className="flex w-full shrink-0 snap-start snap-always *:w-full" key={index}>{slide}</li>)}
      </ul>
      <div className="mt-3 flex items-center justify-end gap-2">
        <p className="type-print mr-2 font-bold" role="status">{current + 1} / {slides.length}</p>
        <Button variant="icon" className="border-2" aria-label={labels.previous} onClick={() => show(current - 1)}><Icon name="back" className="size-5" /></Button>
        <Button variant="icon" className="border-2" aria-label={labels.next} onClick={() => show(current + 1)}><Icon name="forward" className="size-5" /></Button>
      </div>
    </div>
  );
}
