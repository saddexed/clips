"use client";

import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

const CYCLE = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const index = Math.max(0, CYCLE.findIndex((option) => option.value === theme));
  const current = CYCLE[index];
  const next = CYCLE[(index + 1) % CYCLE.length];
  const Icon = current.icon;

  return (
    <button
      type="button"
      onClick={() => setTheme(next.value)}
      // Use a stable system icon until the saved theme is available after hydration.
      title={mounted ? `Theme: ${current.label} - switch to ${next.label}` : "Theme"}
      aria-label={mounted ? `Theme: ${current.label}. Switch to ${next.label}` : "Theme"}
      className="grid size-8 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:text-ink"
    >
      {mounted ? <Icon size={15} strokeWidth={2.25} /> : <Monitor size={15} strokeWidth={2.25} />}
    </button>
  );
}
