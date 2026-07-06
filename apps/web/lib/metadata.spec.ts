import { describe, expect, it, vi } from "vitest";

vi.mock("./env", () => ({
  webEnv: {
    siteUrl: "https://devatlas.ir",
    apiBaseUrl: "https://api.devatlas.ir",
    appName: "DevAtlas",
  },
}));

import { buildPageMetadata, pageUrl } from "./metadata";

describe("buildPageMetadata", () => {
  it("sets canonical and openGraph url per page", () => {
    const metadata = buildPageMetadata({
      title: "React Guide",
      description: "Learn React patterns",
      path: "/guides/react-patterns",
    });

    expect(pageUrl("/guides/react-patterns")).toBe(
      "https://devatlas.ir/guides/react-patterns",
    );
    expect(metadata.alternates?.canonical).toBe(
      "https://devatlas.ir/guides/react-patterns",
    );
    expect(metadata.openGraph).toMatchObject({
      url: "https://devatlas.ir/guides/react-patterns",
      title: "React Guide",
      description: "Learn React patterns",
    });
  });
});
