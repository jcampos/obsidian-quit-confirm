export interface PreventableEvent {
  preventDefault(): void;
}

export interface ElectronApp {
  on(event: "before-quit", listener: (e: PreventableEvent) => void): void;
  removeListener(event: "before-quit", listener: (e: PreventableEvent) => void): void;
  quit(): void;
}

export interface ElectronWindow {
  on(event: "close", listener: (e: PreventableEvent) => void): void;
  removeListener(event: "close", listener: (e: PreventableEvent) => void): void;
  close(): void;
}

export interface ElectronBridge {
  isAvailable(): boolean;
  getApp(): ElectronApp;
  getCurrentWindow(): ElectronWindow;
}

interface RemoteModule {
  app: ElectronApp;
  getCurrentWindow(): ElectronWindow;
}

export type RemoteResolver = () => RemoteModule | null;

const defaultResolvers: RemoteResolver[] = [
  () => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      return require("@electron/remote") as RemoteModule;
    } catch {
      return null;
    }
  },
  () => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const electron = require("electron") as { remote?: RemoteModule };
      return electron.remote ?? null;
    } catch {
      return null;
    }
  },
];

function isValid(m: RemoteModule | null): m is RemoteModule {
  return !!m && !!m.app && typeof m.getCurrentWindow === "function";
}

export function createElectronBridge(
  resolvers: RemoteResolver[] = defaultResolvers
): ElectronBridge {
  let remote: RemoteModule | null = null;
  for (const resolve of resolvers) {
    const candidate = resolve();
    if (isValid(candidate)) {
      remote = candidate;
      break;
    }
  }
  return {
    isAvailable: () => remote !== null,
    getApp: () => {
      if (!remote) throw new Error("Electron bridge unavailable");
      return remote.app;
    },
    getCurrentWindow: () => {
      if (!remote) throw new Error("Electron bridge unavailable");
      return remote.getCurrentWindow();
    },
  };
}
