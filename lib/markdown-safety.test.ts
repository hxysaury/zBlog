import { describe, expect, it } from "vitest";

import { sanitizeUrl } from "./markdown-safety";

describe("sanitizeUrl", () => {
  it("allows site internal path", () => {
    expect(sanitizeUrl("/imgs/demo.png")).toBe("/imgs/demo.png");
  });

  it("blocks javascript protocol", () => {
    expect(sanitizeUrl("javascript:alert(1)")).toBe("#");
  });

  it("allows https link", () => {
    expect(sanitizeUrl("https://example.com")).toBe("https://example.com");
  });
});
