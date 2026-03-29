import { describe, expect, it } from "vitest";

import { createHeadingId } from "./heading-id";

describe("createHeadingId", () => {
  it("creates stable id from Chinese heading", () => {
    expect(createHeadingId("日常工作内容")).toBe("日常工作内容");
  });

  it("normalizes mixed content heading", () => {
    expect(createHeadingId("Hello World 2026!")).toBe("hello-world-2026");
  });
});
