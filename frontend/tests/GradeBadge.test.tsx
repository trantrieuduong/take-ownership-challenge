import { render, screen } from "@testing-library/react";
import { GradeBadge, gradeLabel } from "../src/components/GradeBadge";

describe("GradeBadge", () => {
  it("renders grade code", () => {
    render(<GradeBadge grade="A" />);
    expect(screen.getByText(/^A/)).toBeInTheDocument();
  });

  it("renders with label when showLabel=true", () => {
    render(<GradeBadge grade="B" showLabel />);
    expect(screen.getByText(/Trầy nhẹ/)).toBeInTheDocument();
  });

  it("renders Parts grade", () => {
    render(<GradeBadge grade="Parts" />);
    expect(screen.getByText(/Parts/)).toBeInTheDocument();
  });
});

describe("gradeLabel", () => {
  it("returns correct label for A", () => {
    expect(gradeLabel("A")).toBe("Như mới");
  });
  it("returns correct label for Parts", () => {
    expect(gradeLabel("Parts")).toBe("Lấy linh kiện");
  });
  it("returns grade code for unknown", () => {
    expect(gradeLabel("X")).toBe("X");
  });
});
