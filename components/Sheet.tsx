"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { Roll } from "@/components/Roll";

interface SheetProps {
  /** Names the dialog for screen readers. */
  title: string;
  label: string;
  /** The same content as a page of its own, for new tabs and visitors without JavaScript. */
  href: string;
  className: string;
  children: ReactNode;
}

export function Sheet({ title, label, href, className, children }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);

  // Open for as long as its own history entry is the current one, so Back closes it.
  useEffect(() => {
    const dialog = ref.current;
    const sync = () => {
      if (history.state?.sheet === href) {
        dialog?.showModal();
      } else {
        dialog?.close();
      }
    };
    sync();
    addEventListener("popstate", sync);
    return () => {
      removeEventListener("popstate", sync);
      // Next keeps this page mounted after navigation, and an open dialog would cover the next page.
      dialog?.close();
    };
  }, [href]);

  const open = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    history.pushState({ sheet: href }, "");
    ref.current?.showModal();
    ref.current?.scrollTo(0, 0);
  };

  return (
    <>
      <a className={className} href={href} onClick={open} aria-label={`${label}: ${title}`}>
        <Roll>{label}</Roll>
      </a>
      <dialog
        ref={ref}
        aria-label={title}
        onClose={(event) => {
          // Closed with the button, Esc or a click outside: leave its history entry too.
          if (!event.currentTarget.open && history.state?.sheet === href) {
            history.back();
          }
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            event.currentTarget.close();
          }
        }}
      >
        <div className="sheet">
          <form method="dialog">
            <button className="roll btn blue">
              <Roll>Close</Roll>
            </button>
          </form>
          {children}
        </div>
      </dialog>
    </>
  );
}
