import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { CompanyLogo, companyLogoSources, companyDomain } from "./company-logo";

// Radix preloads each source through window.Image.
class LoadedImage {
  static instances: LoadedImage[] = [];

  complete = true;
  naturalWidth = 128;
  crossOrigin: string | null = null;
  referrerPolicy = "";
  src = "";
  private listeners = new Map<string, Set<EventListener>>();

  constructor() {
    LoadedImage.instances.push(this);
  }

  addEventListener(type: string, listener: EventListener) {
    const listeners = this.listeners.get(type) ?? new Set<EventListener>();
    listeners.add(listener);
    this.listeners.set(type, listeners);
  }

  removeEventListener(type: string, listener: EventListener) {
    this.listeners.get(type)?.delete(listener);
  }

  emit(type: "load" | "error") {
    const event = { currentTarget: this } as unknown as Event;
    for (const listener of this.listeners.get(type) ?? []) listener(event);
  }
}

beforeEach(() => {
  LoadedImage.instances = [];
  vi.stubGlobal("Image", LoadedImage);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("company logos", () => {
  it("uses a recorded logo, then public domain logos and favicons; never guesses a domain", () => {
    expect(companyLogoSources('https://www.example.com/careers', 'https://assets.example/logo.png', true)).toEqual([
      'https://assets.example/logo.png', 'https://img.replynodes.com/example.com', 'https://www.google.com/s2/favicons?domain=example.com&sz=128',
    ]);
    expect(companyLogoSources(null, null)).toEqual([]);
    expect(companyDomain('127.0.0.1')).toBeNull();
    expect(companyDomain('name@example.com')).toBeNull();
    expect(companyDomain('Example')).toBeNull();
  });
  it("uses initials without loading a provider unless the host opts in", () => {
    const { rerender } = render(<CompanyLogo name="Example" website="example.org" />);
    expect(LoadedImage.instances).toHaveLength(0);
    expect(screen.getByText("E")).toBeTruthy();
    rerender(<CompanyLogo name="Example" website="example.org" logoUrl="/brand.svg" alt="Example brand" />);
    expect(screen.getByRole("img", { name: "Example brand" }).getAttribute("src")).toBe("/brand.svg");
    act(() => LoadedImage.instances.at(-1)?.emit("error"));
    expect(LoadedImage.instances.map(image => image.src)).not.toContain("https://img.replynodes.com/example.org");
    expect(screen.getByText("E")).toBeTruthy();
    expect(companyLogoSources("example.org", "//example.net/brand.svg")).toEqual([]);
  });
  it("falls back on errors and resets when the company changes", () => {
    const { rerender } = render(<CompanyLogo name="Example" lookupByDomain website="example.com" />);
    act(() => LoadedImage.instances.at(-1)?.emit("error"));
    expect(screen.getByRole('img').getAttribute('src')).toContain('google.com/s2');
    act(() => LoadedImage.instances.at(-1)?.emit("error"));
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.getByText('E')).toBeTruthy();
    rerender(<CompanyLogo name="Example Two" lookupByDomain website="example.org" />);
    expect(screen.getByRole('img').getAttribute('src')).toBe('https://img.replynodes.com/example.org');
  });
  it("tries the larger favicon when a domain service returns a tiny image, preserving explicit logos", () => {
    const { rerender } = render(<CompanyLogo name="Example Three" lookupByDomain website="example.net" />);
    Object.defineProperty(screen.getByRole('img'), 'naturalWidth', { value: 16 });
    fireEvent.load(screen.getByRole('img'));
    expect(screen.getByRole('img').getAttribute('src')).toContain('google.com/s2');
    rerender(<CompanyLogo name="Example Three" lookupByDomain website="example.net" logoUrl="https://example.net/chosen.png" />);
    Object.defineProperty(screen.getByRole('img'), 'naturalWidth', { value: 16 });
    fireEvent.load(screen.getByRole('img'));
    expect(screen.getByRole('img').getAttribute('src')).toBe('https://example.net/chosen.png');
  });
});
