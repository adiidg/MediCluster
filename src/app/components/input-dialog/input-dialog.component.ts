import { Component, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DialogService } from '../../services/dialog.service';

@Component({
  selector: 'app-input-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './input-dialog.component.html',
  styleUrls: ['./input-dialog.component.scss']
})
export class InputDialogComponent {
  dialogService = inject(DialogService);
  config = this.dialogService.inputConfig;

  inputValue = signal<string>('');

  constructor() {
    effect(() => {
      // When the dialog opens (config changes), reset the input value
      this.inputValue.set(this.config()?.initialValue || '');
    });
  }

  submit(): void {
    if (this.config()?.required && !this.inputValue().trim()) {
      return; // Do nothing if field is required and empty
    }
    this.dialogService.onInput(this.inputValue());
  }

  cancel(): void {
    this.dialogService.onInput(null);
  }
}