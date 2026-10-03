import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ThemeToggle } from "./ThemeToggle";

test("renders a theme icon before hydration", () => {
  const markup = renderToStaticMarkup(<ThemeToggle />);

  expect(markup).toContain("<svg");
  expect(markup).toContain("lucide-monitor");
  expect(markup).toContain('aria-label="Theme"');
});
