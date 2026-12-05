"use client";

import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [ink, setInk] = useState(false);

  useEffect(() => {
    setInk(document.documentElement.classList.contains("ink"));
  }, []);

  function toggle() {
    const next = !document.documentElement.classList.contains("ink");
    document.documentElement.classList.toggle("ink", next);
    try {
      localStorage.setItem("sf-theme", next ? "ink" : "paper");
    } catch {
      /* ignore private mode */
    }
    setInk(next);
  }

  return (
    <button className="texty" type="button" onClick={toggle}>
      {ink ? "Paper" : "Ink"}
    </button>
  );
}
