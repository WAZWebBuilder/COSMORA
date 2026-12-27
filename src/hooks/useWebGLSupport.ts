"use client";

import { useState, useSyncExternalStore } from "react";

let cachedWebGLSupport: boolean | null = null;

function getWebGLSnapshot(): boolean | null {
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    cachedWebGLSupport = Boolean(gl);
  } catch {
    cachedWebGLSupport = false;
  }
  return cachedWebGLSupport;
}

function getServerSnapshot(): boolean | null {
  return null;
}

function subscribeNoop(): () => void {
  return () => {};
}

export function useWebGLSupport() {
  const supported = useSyncExternalStore(
    subscribeNoop,
    getWebGLSnapshot,
    getServerSnapshot
  );
  const [contextLost, setContextLost] = useState(false);

  return {
    supported,
    contextLost,
    setContextLost,
    canRender3D: supported === true && !contextLost,
  };
}
