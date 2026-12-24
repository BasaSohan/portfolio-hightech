"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { Search, X } from "lucide-react";
import { contactLinks, profile, projects } from "@/data/content";
import { skillCategories } from "@/data/skills";

const rows = [
  { keys: ["←", "→"], label: "Go to the previous or next section" },
  { keys: ["1", "…", "9"], label: "Jump to a section by number" },
  { keys: ["Ctrl/⌘", "K"], label: "Quick search: sections and projects" },
  { keys: ["F6"], label: "Focus the quick search input" },
  { keys: ["?"], label: "Show or hide this list" },
  { keys: ["g"], label: "Open GitHub profile" },
  { keys: ["l"], label: "Open LinkedIn profile" },
  { keys: ["e"], label: "Send an email" },
  { keys: ["Ctrl/⌘", "Shift", "C"], label: "Enter or exit Code Mode" },
  { keys: ["Esc"], label: "Close this list, search, Code Mode or a code viewer" },
];

const sections = [
  { id: "top", label: "Home" },
  { id: "engineering", label: "Engineering Depth" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "achievements", label: "Achievements" },
  { id: "lab", label: "Interactive Lab" },
  { id: "contact", label: "Contact" },
];

interface Result {
  label: string;
  hint: string;
  href: string;
  sectionId?: string;
  /** External link that opens in a new tab. */
  external?: boolean;
}

/** Fuzzy subsequence score: -1 when the query is not a subsequence. */
function fuzzyScore(text: string, query: string) {
  if (!query) return 0;
  if (text.includes(query)) return 1000 - text.indexOf(query);
  let score = 0;
  let from = 0;
  for (const ch of query) {
    const at = text.indexOf(ch, from);
    if (at === -1) return -1;
    score -= at - from;
    from = at + 1;
  }
  return 100 + score;
}

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable);
}

/**
 * Keyboard shortcuts:
 * "?" shows the list, "g" opens GitHub, "l" opens LinkedIn, "e" opens email,
 * 1–9 jump to a section, Ctrl/Cmd+K or F6 opens quick search.
 * Ignored while typing or while Code Mode is open.
 */
export function KeyboardShortcuts() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // Command palette index: sections, projects, skill hubs and contact links.
  const index = useMemo<Result[]>(() => {
    return [
      ...sections.map((section) => ({
        label: section.label,
        hint: "Section",
        href: isHome ? `#${section.id}` : `/#${section.id}`,
        sectionId: section.id,
      })),
      ...projects.map((project) => ({
        label: project.title,
        hint: project.category,
        href: `/projects/${project.slug}`,
      })),
      ...skillCategories.map((category) => ({
        label: category.name,
        hint: `Skill hub · ${category.skills.length}`,
        href: isHome ? "#skills" : "/#skills",
        sectionId: "skills",
      })),
      ...contactLinks.map((link) => ({
        label: link.label === "Email" ? profile.email : link.value,
        hint: `Contact · ${link.label}`,
        href: link.href,
        external: link.icon !== "mail",
      })),
    ];
  }, [isHome]);

  const matches = useMemo<Result[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return index;
    return index
      .map((item) => ({ item, score: fuzzyScore(`${item.label} ${item.hint}`.toLowerCase(), q) }))
      .filter((entry) => entry.score >= 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.item);
  }, [index, query]);
  const results = useMemo(() => matches.slice(0, 12), [matches]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, searchOpen]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (document.documentElement.dataset.code === "1") return;

      // A modal dialog (terminal code viewer, etc.) owns the keyboard while it
      // is open. Only the shortcuts and quick-search dialogs rendered here may
      // keep responding to global keys.
      const modal = document.querySelector<HTMLElement>('[role="dialog"][aria-modal="true"]');
      if (modal && !modal.classList.contains("shortcuts-panel")) return;

      if (searchOpen && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
        event.preventDefault();
        setActiveIndex((previous) => {
          const count = results.length;
          if (!count) return 0;
          return event.key === "ArrowDown" ? (previous + 1) % count : (previous - 1 + count) % count;
        });
        return;
      }

      if (event.key === "Escape") {
        if (searchOpen) {
          setSearchOpen(false);
          setQuery("");
          return;
        }
        if (open) {
          setOpen(false);
          return;
        }
      }

      if ((event.metaKey || event.ctrlKey) && !event.shiftKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (searchOpen) {
          setSearchOpen(false);
          setQuery("");
        } else {
          setOpen(false);
          setQuery("");
          setSearchOpen(true);
        }
        return;
      }

      if (event.key === "F6") {
        event.preventDefault();
        setOpen(false);
        setQuery("");
        setSearchOpen(true);
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      if (isTyping(event.target)) return;

      if (event.key === "?") {
        event.preventDefault();
        setSearchOpen(false);
        setOpen((value) => !value);
        return;
      }
      if (open || searchOpen) return;

      const key = event.key.toLowerCase();
      if (key === "g") {
        window.open(profile.github, "_blank", "noopener,noreferrer");
        return;
      }
      if (key === "l") {
        window.open(profile.linkedin, "_blank", "noopener,noreferrer");
        return;
      }
      if (key === "e") {
        window.location.href = `mailto:${profile.email}`;
        return;
      }
      if (/^[1-9]$/.test(event.key)) {
        const section = sections[Number(event.key) - 1];
        if (!section) return;
        event.preventDefault();
        if (isHome) {
          const unhandled = window.dispatchEvent(
            new CustomEvent("sb-scroll-to", { detail: section.id, cancelable: true }),
          );
          if (unhandled) {
            document.getElementById(section.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        } else {
          window.location.href = `/#${section.id}`;
        }
      }
    };
    // The nav search pill asks this dialog to open.
    const onOpenSearch = () => {
      setOpen(false);
      setQuery("");
      setSearchOpen(true);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("sb-open-search", onOpenSearch);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("sb-open-search", onOpenSearch);
    };
  }, [open, searchOpen, isHome, results.length]);

  // Move focus into the shortcuts dialog; restore focus on close.
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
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

  // Focus the search input when the palette opens; restore focus on close.
  useEffect(() => {
    if (!searchOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    searchRef.current?.focus();
    return () => previous?.focus?.();
  }, [searchOpen]);

  // Keep Tab inside the palette card while it is open.
  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const card = searchRef.current?.closest(".shortcuts-card");
      if (!card) return;
      const focusables = Array.from(
        card.querySelectorAll<HTMLElement>('button, a[href], input, [tabindex]:not([tabindex="-1"])'),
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
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen]);

  const closeSearch = () => {
    setSearchOpen(false);
    setQuery("");
  };

  const goToSection = (id: string) => {
    closeSearch();
    const unhandled = window.dispatchEvent(new CustomEvent("sb-scroll-to", { detail: id, cancelable: true }));
    if (unhandled) document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const first = results[Math.min(activeIndex, results.length - 1)];
    if (!first) return;
    if (first.sectionId && isHome) goToSection(first.sectionId);
    else {
      closeSearch();
      if (first.external) window.open(first.href, "_blank", "noopener,noreferrer");
      else window.location.href = first.href;
    }
  };

  return (
    <>
      {open && (
        <div
          className="shortcuts-panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="shortcuts-title"
          onClick={() => setOpen(false)}
        >
          <div className="shortcuts-card" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between gap-4">
              <h2 id="shortcuts-title" className="font-display text-[1.7rem] font-bold leading-none tracking-[-0.03em]">
                Keyboard shortcuts
              </h2>
              <button
                ref={closeRef}
                type="button"
                className="nav-icon-btn"
                aria-label="Close shortcuts"
                onClick={() => setOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
            <dl className="mt-5 space-y-3">
              {rows.map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-4 border-t border-ivory/[0.08] pt-3">
                  <dt className="text-[0.86rem] leading-snug text-muted">{row.label}</dt>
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
      )}

      {searchOpen && (
        <div
          className="shortcuts-panel shortcuts-panel--search"
          role="dialog"
          aria-modal="true"
          aria-label="Quick search"
          onClick={closeSearch}
        >
          <div className="shortcuts-card shortcuts-card--search" onClick={(event) => event.stopPropagation()}>
            <form onSubmit={onSubmit} className="flex items-center gap-2.5 border-b border-ivory/10 pb-3">
              <Search size={16} className="shrink-0 text-matrix-blue" aria-hidden="true" />
              <input
                ref={searchRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search sections, projects, skills and contact"
                aria-label="Search sections, projects, skills and contact"
                role="combobox"
                aria-expanded="true"
                aria-autocomplete="list"
                aria-haspopup="listbox"
                aria-controls="quick-search-results"
                aria-activedescendant={results[activeIndex] ? `qs-${activeIndex}` : undefined}
                className="w-full bg-transparent font-body text-[0.95rem] text-ivory outline-none placeholder:text-dim"
              />
              <kbd className="shortcut-key">Esc</kbd>
            </form>
            <div className="mt-2 flex items-center justify-between px-1 font-mono text-[0.58rem] uppercase tracking-[0.16em] text-dim">
              <span>{String(matches.length).padStart(2, "0")} {matches.length === 1 ? "match" : "matches"}</span>
              <span>↑ ↓ to move · Enter to open</span>
            </div>
            <ul id="quick-search-results" role="listbox" aria-label="Search results" className="mt-2 space-y-1">
              {results.length === 0 && (
                <li className="px-1 py-3 text-[0.88rem] text-muted">
                  No matches. Try “fraud”, “skills” or “contact”.
                </li>
              )}
              {results.map((result, i) => (
                <li key={`${result.hint}-${result.href}-${i}`} role="option" id={`qs-${i}`} aria-selected={i === activeIndex}>
                  <a
                    href={result.href}
                    target={result.external ? "_blank" : undefined}
                    rel={result.external ? "noreferrer" : undefined}
                    onMouseEnter={() => setActiveIndex(i)}
                    onClick={(event) => {
                      if (result.sectionId && isHome) {
                        event.preventDefault();
                        goToSection(result.sectionId);
                      } else {
                        closeSearch();
                      }
                    }}
                    data-active={i === activeIndex}
                    className="palette-row btn-sheen relative flex items-center justify-between gap-3 overflow-hidden rounded-xl px-3 py-2.5 transition-colors hover:bg-ivory/[0.06] data-[active=true]:bg-matrix-green/10"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="palette-index font-mono text-[0.6rem] tracking-[0.12em] text-dim">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="truncate text-[0.92rem] text-ivory">{result.label}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-dim">
                      {result.hint}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-3 border-t border-ivory/[0.08] pt-3 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-dim">
              Enter opens the first match · Esc closes · F6 opens search
            </p>
          </div>
        </div>
      )}
    </>
  );
}
