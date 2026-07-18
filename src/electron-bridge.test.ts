import { describe, it, expect, vi } from "vitest";
import { createElectronBridge, type RemoteResolver } from "./electron-bridge";

const fakeApp = { on: vi.fn(), removeListener: vi.fn(), quit: vi.fn() };
const fakeWin = { on: vi.fn(), removeListener: vi.fn(), close: vi.fn() };
const goodRemote = { app: fakeApp, getCurrentWindow: () => fakeWin };

describe("createElectronBridge", () => {
  it("is unavailable when no resolver returns a valid remote", () => {
    const resolvers: RemoteResolver[] = [() => null, () => null];
    const bridge = createElectronBridge(resolvers);
    expect(bridge.isAvailable()).toBe(false);
  });

  it("uses the first resolver that returns a valid remote", () => {
    const first: RemoteResolver = () => null;
    const second: RemoteResolver = () => goodRemote;
    const bridge = createElectronBridge([first, second]);
    expect(bridge.isAvailable()).toBe(true);
    expect(bridge.getApp()).toBe(fakeApp);
    expect(bridge.getCurrentWindow()).toBe(fakeWin);
  });

  it("rejects a remote missing app or getCurrentWindow", () => {
    const bad: RemoteResolver = () => ({ app: undefined as any, getCurrentWindow: () => fakeWin });
    const bridge = createElectronBridge([bad]);
    expect(bridge.isAvailable()).toBe(false);
  });

  it("throws when getApp is called while unavailable", () => {
    const bridge = createElectronBridge([() => null]);
    expect(() => bridge.getApp()).toThrow();
  });
});
