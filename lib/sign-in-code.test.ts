import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  SIGN_IN_CODE_TTL_SECONDS,
  readPendingCode,
  writePendingCode,
  clearPendingCode,
} from "./sign-in-code";

function stubStorage() {
  const data = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  });
  return data;
}

describe("pending sign-in code", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    stubStorage();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("returns the email while the code is still valid", () => {
    writePendingCode("a@b.com");
    vi.advanceTimersByTime((SIGN_IN_CODE_TTL_SECONDS - 1) * 1000);
    expect(readPendingCode()).toEqual({ email: "a@b.com" });
  });

  it("returns null and clears the entry once expired", () => {
    writePendingCode("a@b.com");
    vi.advanceTimersByTime((SIGN_IN_CODE_TTL_SECONDS + 1) * 1000);
    expect(readPendingCode()).toBeNull();
    expect(localStorage.getItem("signin-code-pending")).toBeNull();
  });

  it("returns null after clearPendingCode", () => {
    writePendingCode("a@b.com");
    clearPendingCode();
    expect(readPendingCode()).toBeNull();
  });

  it("returns null for malformed stored JSON", () => {
    localStorage.setItem("signin-code-pending", "{not json");
    expect(readPendingCode()).toBeNull();
  });

  it("returns null when the stored entry has no email", () => {
    localStorage.setItem("signin-code-pending", JSON.stringify({ sentAt: Date.now() }));
    expect(readPendingCode()).toBeNull();
  });

  it("does not throw when localStorage is unavailable", () => {
    const boom = () => { throw new Error("denied"); };
    vi.stubGlobal("localStorage", { getItem: boom, setItem: boom, removeItem: boom });
    expect(readPendingCode()).toBeNull();
    expect(() => writePendingCode("a@b.com")).not.toThrow();
    expect(() => clearPendingCode()).not.toThrow();
  });
});
