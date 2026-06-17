import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PlatformOverview } from "./platform-overview";

describe("PlatformOverview", () => {
  it("renders platform name", () => {
    render(<PlatformOverview guideCount={5} toolCount={3} />);
    expect(screen.getByText("DevAtlas")).toBeInTheDocument();
  });

  it("renders guide count", () => {
    render(<PlatformOverview guideCount={5} toolCount={3} />);
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("renders tool count", () => {
    render(<PlatformOverview guideCount={5} toolCount={3} />);
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("renders zero counts", () => {
    render(<PlatformOverview guideCount={0} toolCount={0} />);
    const zeros = screen.getAllByText("0");
    expect(zeros).toHaveLength(2);
  });

  it("renders guide and tool seed labels", () => {
    render(<PlatformOverview guideCount={5} toolCount={3} />);
    expect(screen.getByText("Guides seed")).toBeInTheDocument();
    expect(screen.getByText("Tools seed")).toBeInTheDocument();
  });
});
