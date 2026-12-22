"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { profile } from "@/data/content";

const rows = [
  { keys: ["←", "→"], label: "Go to the previous or next section" },
  { keys: ["?"], label: "Show or hide this list" },
  { keys: ["g"], label: "Open GitHub profile" },
  { keys: ["Ctrl/⌘", "Shift", "C"], label: "Enter or exit Code Mode" },
  { keys: ["Esc"], label: "Close this list, Code Mode or a code viewer" },
];

/** Keyboard shortcuts: "g" opens GitHub, "?" shows the list. Ignored while typing. */
export function KeyboardShortcuts() {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      if (document.documentElement.dataset.code === "1") return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === "?") {
        event.preventDefault();
        setOpen((value) => !value);
        return;
      }
      if (open) return;
      if (event.key.toLowerCase() === "g") {
        window.open(profile.github, "_blank", "noopener,noreferrer");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Move focus into the dialog and keep Tab inside it; restore focus on close.
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const card = closeRef.current?.closest(".shortcuts-card");
      if (!card) return;
      const focusables = Array.from(
        card.querySelectorAll<HTMLElement>('button, a[href], [tabindex]:not([tabindex="-1"])'),
      ).filter((el) => !el.hasAttribute("disabled"));
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="shortcuts-panel" role="dialog" aria-modal="true" aria-labelledby="shortcuts-title" onClick={() => setOpen(false)}>
      <div className="shortcuts-card" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-center justify-between gap-4">
          <h2 id="shortcuts-title" className="font-display text-[1.7rem] font-bold leading-none tracking-[-0.03em]">
            Keyboard shortcuts
          </h2>
          <button ref={closeRef} type="button" className="nav-icon-btn" aria-label="Close shortcuts" onClick={() => setOpen(false)}>
            <X size={16} />
          </button>
        </div>
        <dl className="mt-5 space-y-3">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-4 border-t border-ivory/[0.08] pt-3">
              <dt className="text-[0.9rem] text-muted">{row.label}</dt>
              <dd className="flex shrink-0 gap-1.5">
                {row.keys.map((key) => (
                  <kbd key={key} className="shortcut-key">
                    {key}
                  </kbd>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
