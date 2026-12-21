"use client";

import { Component, type ReactNode } from "react";

/** True when the browser can create a WebGL context. */
export function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    return !!gl;
  } catch {
    return false;
  }
}

/**
 * Keeps the page alive if the 3D scene throws (for example when a browser blocks
 * WebGL). The hero then shows its static gradient fallback instead.
 */
export class SceneBoundary extends Component<
  { children: ReactNode; onError?: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}
