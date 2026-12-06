import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import {
  RelativeDate,
  exactDateLabel,
  parseDateValue,
  relativeDateLabel,
} from "./relative-date";

afterEach(cleanup);

describe("RelativeDate", () => {
  it("uses natural library-backed relative wording", () => {
    const value = new Date(2026, 5, 13, 14, 32);
    const now = new Date(2026, 5, 15, 14, 32);
    expect(relativeDateLabel(value, now)).toBe("2 days ago");
    expect(relativeDateLabel(new Date(2026, 5, 1, 14, 32), now)).toBe("2 weeks ago");
  });

  it("opens the local timestamp", () => {
    const value = new Date(2026, 5, 13, 14, 32);
    const now = new Date(2026, 5, 15, 14, 32);
    render(<RelativeDate value={value} now={now} />);

    const trigger = screen.getByRole("button", { name: /2 days ago/i });
    expect((trigger as HTMLElement).style.borderBottom).toBe("1px dotted currentcolor");
    fireEvent.keyDown(trigger, { key: "Enter" });

    expect(screen.getByText(/^13 Jun 2026, 14:32/)).toBeTruthy();
  });

  it("handles Unix seconds and invalid values safely", () => {
    expect(parseDateValue(1_700_000_000)?.getTime()).toBe(1_700_000_000_000);
    expect(parseDateValue(2020)?.getFullYear()).toBe(2020);
    expect(parseDateValue("2026-07-08")?.getDate()).toBe(8);
    expect(parseDateValue("not-a-date")).toBeNull();
    expect(exactDateLabel("not-a-date")).toBeNull();
  });
});
