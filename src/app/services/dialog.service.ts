import { Injectable, signal } from '@angular/core';
import { AlertDialogConfig, ConfirmDialogConfig, InputDialogConfig } from '../interfaces/dialog.interface';

@Injectable({
  providedIn: 'root'
})
export class DialogService {
  // Signals to hold the configuration for each dialog.
  // A non-null value means the dialog should be open.
  alertConfig = signal<AlertDialogConfig | null>(null);
  confirmConfig = signal<ConfirmDialogConfig | null>(null);
  inputConfig = signal<InputDialogConfig | null>(null);

  // Private properties to hold the promise's resolve function
  private resolveAlert!: () => void;
  private resolveConfirm!: (value: boolean) => void;
  private resolveInput!: (value: string | null) => void;

  /**
   * Displays an alert dialog.
   * @returns A promise that resolves when the user clicks "OK".
   */
  alert(title: string, message: string): Promise<void> {
    this.alertConfig.set({ title, message });
    return new Promise<void>((resolve) => {
      this.resolveAlert = resolve;
    });
  }

  /**
   * Displays a confirmation dialog.
   * @returns A promise that resolves to `true` if confirmed, `false` otherwise.
   */
  confirm(config: Omit<ConfirmDialogConfig, 'confirmText' | 'cancelText'> & { confirmText?: string; cancelText?: string }): Promise<boolean> {
    const fullConfig: ConfirmDialogConfig = {
      confirmText: 'Confirm',
      cancelText: 'Cancel',
      ...config,
    };
    this.confirmConfig.set(fullConfig);
    return new Promise<boolean>((resolve) => {
      this.resolveConfirm = resolve;
    });
  }

  /**
   * Displays a dialog with a text input field.
   * @returns A promise that resolves with the entered string, or `null` if canceled.
   */
  input(config: Omit<InputDialogConfig, 'confirmText' | 'cancelText'> & { confirmText?: string; cancelText?: string }): Promise<string | null> {
    const fullConfig: InputDialogConfig = {
      confirmText: 'Submit',
      cancelText: 'Cancel',
      ...config,
    };
    this.inputConfig.set(fullConfig);
    return new Promise<string | null>((resolve) => {
      this.resolveInput = resolve;
    });
  }

  // --- Internal methods called by the dialog components themselves ---

  onAlertAcknowledge(): void {
    if (this.resolveAlert) {
      this.resolveAlert();
    }
    this.alertConfig.set(null);
  }

  onConfirm(result: boolean): void {
    if (this.resolveConfirm) {
      this.resolveConfirm(result);
    }
    this.confirmConfig.set(null);
  }

  onInput(result: string | null): void {
    if (this.resolveInput) {
      this.resolveInput(result);
    }
    this.inputConfig.set(null);
  }
}