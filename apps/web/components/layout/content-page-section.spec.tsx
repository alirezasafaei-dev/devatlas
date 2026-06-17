import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ContentPageSection } from "./content-page-section";

describe("ContentPageSection", () => {
  it("renders title", () => {
    render(
      <ContentPageSection title="Guides" description="Browse all guides">
        <div />
      </ContentPageSection>,
    );
    expect(screen.getByText("Guides")).toBeInTheDocument();
  });

  it("renders description", () => {
    render(
      <ContentPageSection title="Guides" description="Browse all guides">
        <div />
      </ContentPageSection>,
    );
    expect(screen.getByText("Browse all guides")).toBeInTheDocument();
  });

  it("renders children", () => {
    render(
      <ContentPageSection title="Tools" description="Browse tools">
        <p>Child content</p>
      </ContentPageSection>,
    );
    expect(screen.getByText("Child content")).toBeInTheDocument();
  });
});
