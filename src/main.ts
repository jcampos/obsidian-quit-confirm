import { Plugin } from "obsidian";

export default class QuitConfirmPlugin extends Plugin {
  onload(): void {
    console.log("[quit-confirm] loaded");
  }

  onunload(): void {
    console.log("[quit-confirm] unloaded");
  }
}
