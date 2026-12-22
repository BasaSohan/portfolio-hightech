"use client";

import { useEffect, useState } from "react";

const CHANGE_EVENT = "sb-focus-mode";

/**
 * Reading mode: hides decorative layers, stops CSS motion and pauses the 3D
 * render loops. The choice is saved in localStorage and broadcast to every
 * component that listens (nav, hero scene, skills scene).
 */
export function applyFocusMode(on: boolean) {
  const root = document.documentElement;
  if (on) root.dataset.focus = "1";
  else delete root.dataset.focus;
  try {
    window.localStorage.setItem("sb-focus", on ? "1" : "0");
  } catch {
    /* private mode: ignore */
  }
  window.dispatchEvent(new CustomEvent<boolean>(CHANGE_EVENT, { detail: on }));
}

export function useFocusMode(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(false);

  useEffect(() => {
    let saved = false;
    try {
      saved = window.localStorage.getItem("sb-focus") === "1";
    } catch {
      saved = false;
    }
    if (saved) {
      document.documentElement.dataset.focus = "1";
      setOn(true);
    }
    const onChange = (event: Event) => setOn(Boolean((event as CustomEvent<boolean>).detail));
    window.addEventListener(CHANGE_EVENT, onChange);
    return () => window.removeEventListener(CHANGE_EVENT, onChange);
  }, []);

  return [on, applyFocusMode];
}
