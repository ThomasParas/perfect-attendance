/// <reference types="vite/client" />
import { describe, expect, it } from "vitest";
import html from "../index.html?raw";

const files = Object.keys(import.meta.glob("../public/*"));
const SITE = "https://thomasparas.github.io/perfect-attendance/";

describe("the shared link", () => {
  it("points its picture and icons at files that exist", () => {
    const pictures = [...html.matchAll(/content="([^"]+\.(?:jpg|png))"/g)].map((m) => m[1]!);
    const icons = [...html.matchAll(/<link rel="[^"]*icon"[^>]*href="([^"]+)"/g)].map((m) => m[1]!);
    expect(pictures.length).toBeGreaterThan(0);
    expect(icons.length).toBeGreaterThan(0);
    for (const url of pictures) expect(url.startsWith(SITE), url).toBe(true); // chat apps ignore relative addresses
    for (const path of [...pictures.map((url) => url.slice(SITE.length)), ...icons.map((i) => i.replace(/^\.?\//, ""))]) {
      expect(files, path).toContain(`../public/${path}`);
    }
  });

  it("doesn't give away the last word", () => {
    expect(html).not.toMatch(/absent/i);
  });
});
