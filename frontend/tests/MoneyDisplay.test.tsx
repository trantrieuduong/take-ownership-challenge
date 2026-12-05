import { render, screen } from "@testing-library/react";
import { MoneyDisplay } from "../src/components/MoneyDisplay";

describe("MoneyDisplay", () => {
  it("formats 190000 as 190.000 ₫", () => {
    render(<MoneyDisplay amount={190000} />);
    expect(screen.getByText(/190\.000\s*₫/)).toBeInTheDocument();
  });

  it("formats 1000000 as 1.000.000 ₫", () => {
    render(<MoneyDisplay amount={1000000} />);
    expect(screen.getByText(/1\.000\.000\s*₫/)).toBeInTheDocument();
  });

  it("formats 0 as 0 ₫", () => {
    render(<MoneyDisplay amount={0} />);
    expect(screen.getByText(/0\s*₫/)).toBeInTheDocument();
  });
});
