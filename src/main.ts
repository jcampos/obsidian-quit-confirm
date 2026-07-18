import { Platform, Plugin } from "obsidian";
import { createElectronBridge, type ElectronBridge } from "./electron-bridge";
import { ConfirmQuitModal } from "./confirm-modal";

export default class QuitConfirmPlugin extends Plugin {
  private bridge?: ElectronBridge;
  private modalOpen = false;

  onload(): void {
    // macOS-only: Cmd+Q is the quit gesture we can own. Elsewhere, do nothing.
    if (!Platform.isMacOS) {
      return;
    }
    const bridge = createElectronBridge();
    if (!bridge.isAvailable()) {
      console.warn(
        "[quit-confirm] Electron bridge unavailable — quit confirmation disabled."
      );
      return;
    }
    this.bridge = bridge;
    this.addCommand({
      id: "confirm-quit",
      name: "Quit Obsidian (with confirmation)",
      hotkeys: [{ modifiers: ["Mod"], key: "q" }],
      callback: () => this.requestQuit(),
    });
  }

  private requestQuit(): void {
    if (this.modalOpen || !this.bridge) return;
    this.modalOpen = true;
    const bridge = this.bridge;
    new ConfirmQuitModal(this.app, (quit) => {
      this.modalOpen = false;
      if (quit) {
        try {
          bridge.getApp().quit();
        } catch (e) {
          console.error("[quit-confirm] app.quit() failed:", e);
        }
      }
    }).open();
  }
}
