import { describe, expect, it } from "vitest";

import { sanitizeHtml } from "./sanitize";

describe("sanitizeHtml", () => {
  it("removes simple script tags", () => {
    expect(sanitizeHtml('<script>alert("xss")</script>')).toBe("");
  });

  it("removes script tags with attributes", () => {
    expect(sanitizeHtml('<script src="malicious.js"></script>')).toBe("");
  });

  it("removes nested script content", () => {
    expect(sanitizeHtml('<script>var a = "<div>inner</div>";</script>')).toBe(
      "",
    );
  });

  it("preserves non-script HTML", () => {
    expect(sanitizeHtml("<div>Hello World</div>")).toBe(
      "<div>Hello World</div>",
    );
  });

  it("removes onclick event handlers", () => {
    expect(sanitizeHtml('<button onclick="alert(1)">Click</button>')).toBe(
      "<button>Click</button>",
    );
  });

  it("removes onerror event handlers", () => {
    expect(sanitizeHtml('<img src="x" onerror="alert(1)">')).toBe(
      '<img src="x">',
    );
  });

  it("removes onload event handlers", () => {
    expect(sanitizeHtml('<body onload="alert(1)">')).toBe("<body>");
  });

  it("removes various event handlers", () => {
    const input =
      '<div onmouseover="evil()" onfocus="evil()" onkeydown="evil()">text</div>';
    expect(sanitizeHtml(input)).toBe("<div>text</div>");
  });

  it("preserves normal attributes", () => {
    const input =
      '<a class="link" id="main" href="/path" src="img.png">text</a>';
    expect(sanitizeHtml(input)).toBe(input);
  });

  it("replaces javascript: URI scheme", () => {
    expect(sanitizeHtml('href="javascript:alert(1)"')).toBe(
      'href=" data-removed:alert(1)"',
    );
  });

  it("replaces vbscript: URI scheme", () => {
    expect(sanitizeHtml('href="vbscript:msgbox(1)"')).toBe(
      'href=" data-removed:msgbox(1)"',
    );
  });

  it("replaces data: URI scheme in href", () => {
    expect(
      sanitizeHtml('href="data:text/html,<script>alert(1)</script>"'),
    ).toBe('href=" data-removed:text/html,"');
  });

  it("handles empty string input", () => {
    expect(sanitizeHtml("")).toBe("");
  });

  it("handles HTML with no dangerous content", () => {
    const input = '<p class="content">Safe paragraph</p>';
    expect(sanitizeHtml(input)).toBe(input);
  });

  it("handles multiple script tags", () => {
    expect(
      sanitizeHtml("<script>a</script><p>safe</p><script>b</script>"),
    ).toBe("<p>safe</p>");
  });

  it("handles mixed safe and dangerous content", () => {
    const input =
      '<div onclick="evil()"><script>x</script><a href="javascript:void(0)">link</a></div>';
    expect(sanitizeHtml(input)).toBe(
      '<div><a href=" data-removed:void(0)">link</a></div>',
    );
  });
});
