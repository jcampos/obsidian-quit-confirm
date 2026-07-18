import { describe, it, expect, vi } from "vitest";
import { createElectronBridge, type RemoteResolver } from "./electron-bridge";

const fakeApp = { quit: vi.fn() };
const goodRemote = { app: fakeApp };

describe("createElectronBridge", () => {
  it("is unavailable when no resolver returns a valid remote", () => {
    const resolvers: RemoteResolver[] = [() => null, () => null];
    expect(createElectronBridge(resolvers).isAvailable()).toBe(false);
  });

  it("uses the first resolver that returns a valid remote", () => {
    const bridge = createElectronBridge([() => null, () => goodRemote]);
    expect(bridge.isAvailable()).toBe(true);
    expect(bridge.getApp()).toBe(fakeApp);
  });

  it("rejects a remote whose app has no quit()", () => {
    const bridge = createElectronBridge([() => ({ app: {} as any })]);
    expect(bridge.isAvailable()).toBe(false);
  });

  it("throws when getApp is called while unavailable", () => {
    expect(() => createElectronBridge([() => null]).getApp()).toThrow();
  });
});
