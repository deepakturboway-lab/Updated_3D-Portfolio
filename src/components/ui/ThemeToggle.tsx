"use client";

import { useCallback } from "react";
import { useTheme } from "@/lib/theme";

type Props = { className?: string };

/**
 * Sun / moon glass button. Hands the click coordinates to the theme provider
 * so the View Transition circular reveal starts from the button itself.
 */
export default function ThemeToggle({ className }: Props) {
  const { theme, mounted, toggleTheme } = useTheme();
  const isDark = mounted && theme === "dark";

  const onClick = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      const keyboard = event.detail === 0;
      toggleTheme({
        x: keyboard ? rect.left + rect.width / 2 : event.clientX,
        y: keyboard ? rect.top + rect.height / 2 : event.clientY,
      });
    },
    [toggleTheme],
  );

  return (
    <button
      type="button"
      className={`theme-toggle ${className ?? ""}`}
      onClick={onClick}
      aria-label={isDark ? "Switch to daylight theme" : "Switch to moonlit snow theme"}
      title={isDark ? "Switch to daylight" : "Switch to moonlit snow"}
      data-cursor="hover"
    >
      <span className="theme-toggle__spark" aria-hidden="true" />
      <span className="theme-toggle__icon theme-toggle__sun" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
          <circle cx="12" cy="12" r="4.1" fill="currentColor" fillOpacity="0.22" />
          <path d="M12 2.6v2.3M12 19.1v2.3M2.6 12h2.3M19.1 12h2.3M5.3 5.3l1.7 1.7M17 17l1.7 1.7M18.7 5.3 17 7M7 17l-1.7 1.7" />
        </svg>
      </span>
      <span className="theme-toggle__icon theme-toggle__moon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M20.2 14.6A8.6 8.6 0 0 1 9.4 3.8a.7.7 0 0 0-.9-.8A9.6 9.6 0 1 0 21 15.5a.7.7 0 0 0-.8-.9Z" />
        </svg>
      </span>
    </button>
  );
}
