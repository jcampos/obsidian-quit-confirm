export interface ElectronApp {
  quit(): void;
}

export interface ElectronBridge {
  isAvailable(): boolean;
  getApp(): ElectronApp;
}

interface RemoteModule {
  app: ElectronApp;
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
  return !!m && !!m.app && typeof m.app.quit === "function";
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
  };
}
