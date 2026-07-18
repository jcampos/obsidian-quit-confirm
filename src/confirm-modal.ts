import { App, Modal, Setting } from "obsidian";

export class ConfirmQuitModal extends Modal {
  private resolved = false;

  constructor(app: App, private onChoice: (quit: boolean) => void) {
    super(app);
  }

  onOpen(): void {
    this.modalEl.addClass("quit-confirm-modal");

    // While the modal is open Obsidian uses the modal's keyboard scope, where
    // our plugin command's Cmd+Q hotkey is inactive — so a second Cmd+Q would
    // fall through to the native menu accelerator and quit immediately. Capture
    // Cmd+Q here and swallow it (return false) so the user must click a button.
    this.scope.register(["Mod"], "q", () => false);

    this.titleEl.setText("Quit Obsidian?");
    this.contentEl.createEl("p", {
      text: "You may have a session running. Are you sure you want to quit?",
    });
    new Setting(this.contentEl)
      .addButton((b) =>
        b
          .setButtonText("Cancel")
          .setCta()
          .onClick(() => this.choose(false))
      )
      .addButton((b) =>
        b
          .setButtonText("Quit")
          .setWarning()
          .onClick(() => this.choose(true))
      );
  }

  private choose(quit: boolean): void {
    if (this.resolved) return;
    this.resolved = true;
    this.close();
    this.onChoice(quit);
  }

  onClose(): void {
    // Esc / click-outside without an explicit choice = cancel.
    if (!this.resolved) {
      this.resolved = true;
      this.onChoice(false);
    }
  }
}
