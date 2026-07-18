import { App, Modal, Setting } from "obsidian";

export class ConfirmQuitModal extends Modal {
  private resolved = false;

  constructor(app: App, private onChoice: (quit: boolean) => void) {
    super(app);
  }

  onOpen(): void {
    // While the modal is open Obsidian uses the modal's keyboard scope, where
    // our plugin command's Cmd+Q hotkey is inactive — so a second Cmd+Q would
    // fall through to the native menu accelerator and quit immediately. Capture
    // Cmd+Q here and swallow it (return false) so the user must click a button.
    this.scope.register(["Mod"], "q", () => false);

    this.titleEl.setText("Sair do Obsidian?");
    this.contentEl.createEl("p", {
      text: "Podes ter uma sessão a decorrer. Queres mesmo sair?",
    });
    new Setting(this.contentEl)
      .addButton((b) =>
        b
          .setButtonText("Cancelar")
          .setCta()
          .onClick(() => this.choose(false))
      )
      .addButton((b) =>
        b
          .setButtonText("Sair")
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
