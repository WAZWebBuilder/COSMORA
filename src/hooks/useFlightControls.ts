"use client";

import { useCallback, useEffect, useRef } from "react";

export interface FlightInputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  boost: boolean;
  /** Touch joystick normalized axes (-1..1) */
  joyX: number;
  joyY: number;
}

export function useFlightControls({
  paused,
  onPulse,
  onTogglePause,
  onReset,
}: {
  paused: boolean;
  onPulse: () => void;
  onTogglePause: () => void;
  onReset: () => void;
}) {
  const inputRef = useRef<FlightInputState>({
    forward: false,
    backward: false,
    left: false,
    right: false,
    up: false,
    down: false,
    boost: false,
    joyX: 0,
    joyY: 0,
  });

  const clearInputs = useCallback(() => {
    inputRef.current.forward = false;
    inputRef.current.backward = false;
    inputRef.current.left = false;
    inputRef.current.right = false;
    inputRef.current.up = false;
    inputRef.current.down = false;
    inputRef.current.boost = false;
    inputRef.current.joyX = 0;
    inputRef.current.joyY = 0;
  }, []);

  useEffect(() => {
    if (paused) {
      clearInputs();
    }
  }, [paused, clearInputs]);

  useEffect(() => {
    const isTypingTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName.toLowerCase();
      return (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        target.isContentEditable
      );
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;

      if (e.code === "Escape") {
        e.preventDefault();
        onTogglePause();
        return;
      }

      if (paused) return;

      switch (e.code) {
        case "KeyW":
        case "ArrowUp":
          inputRef.current.forward = true;
          break;
        case "KeyS":
        case "ArrowDown":
          inputRef.current.backward = true;
          break;
        case "KeyA":
        case "ArrowLeft":
          inputRef.current.left = true;
          break;
        case "KeyD":
        case "ArrowRight":
          inputRef.current.right = true;
          break;
        case "Space":
          e.preventDefault();
          inputRef.current.up = true;
          break;
        case "ShiftLeft":
        case "ShiftRight":
          inputRef.current.down = true;
          break;
        case "KeyB":
          inputRef.current.boost = true;
          break;
        case "KeyF":
        case "Enter":
          if (e.code === "KeyF") {
            e.preventDefault();
            onPulse();
          }
          break;
        case "KeyR":
          e.preventDefault();
          onReset();
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case "KeyW":
        case "ArrowUp":
          inputRef.current.forward = false;
          break;
        case "KeyS":
        case "ArrowDown":
          inputRef.current.backward = false;
          break;
        case "KeyA":
        case "ArrowLeft":
          inputRef.current.left = false;
          break;
        case "KeyD":
        case "ArrowRight":
          inputRef.current.right = false;
          break;
        case "Space":
          inputRef.current.up = false;
          break;
        case "ShiftLeft":
        case "ShiftRight":
          inputRef.current.down = false;
          break;
        case "KeyB":
          inputRef.current.boost = false;
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", clearInputs);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", clearInputs);
    };
  }, [paused, onPulse, onTogglePause, onReset, clearInputs]);

  return inputRef;
}
