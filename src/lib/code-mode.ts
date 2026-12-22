"use client";

import { useEffect, useState } from "react";

const CHANGE_EVENT = "sb-code-mode";

/**
 * Code Mode: a plain, minimal view of real source excerpts. The choice is saved
 * in localStorage and broadcast so 3D scenes can pause while it is open.
 */
export function applyCodeMode(on: boolean) {
  const root = document.documentElement;
  if (on) root.dataset.code = "1";
  else delete root.dataset.code;
  try {
    window.localStorage.setItem("sb-code", on ? "1" : "0");
  } catch {
    /* private mode: ignore */
  }
  window.dispatchEvent(new CustomEvent<boolean>(CHANGE_EVENT, { detail: on }));
}

export function useCodeMode(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(false);

  useEffect(() => {
    let saved = false;
    try {
      saved = window.localStorage.getItem("sb-code") === "1";
    } catch {
      saved = false;
    }
    if (saved) {
      document.documentElement.dataset.code = "1";
      setOn(true);
    }
    const onChange = (event: Event) => setOn(Boolean((event as CustomEvent<boolean>).detail));
    window.addEventListener(CHANGE_EVENT, onChange);
    return () => window.removeEventListener(CHANGE_EVENT, onChange);
  }, []);

  return [on, applyCodeMode];
}
