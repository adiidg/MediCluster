import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';

import { Document, DocumentStatus } from '../../../../interfaces/document.interface';

type StatusStyle = {
  icon: string;
  colorClass: string;
};

@Component({
  selector: 'app-document-list',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule
  ],
  templateUrl: './document-list.component.html',
  styleUrls: ['./document-list.component.scss']
})
export class DocumentListComponent {
  @Input() title: string = "Documents";
  @Input() documents: Document[] = [];
  @Input() isLoading: boolean = false;

  // --- NEW INPUTS to control which buttons are visible ---
  @Input() showVerifyAction: boolean = false;
  @Input() showRejectAction: boolean = false;
  @Input() showSignAction: boolean = false;

  // --- NEW OUTPUTS to notify the parent component of an action ---
  @Output() verify = new EventEmitter<Document>();
  @Output() reject = new EventEmitter<Document>();
  @Output() sign = new EventEmitter<Document>();

  private statusStyles: Record<DocumentStatus, StatusStyle> = {
    'Pending Verification': { icon: 'pending', colorClass: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300 border-yellow-500' },
    'Pending Signature': { icon: 'draw', colorClass: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300 border-blue-500' },
    'Valid': { icon: 'check_circle', colorClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300 border-emerald-500' },
    'Invalid': { icon: 'cancel', colorClass: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300 border-red-500' }
  };

  getStatusStyle(status: DocumentStatus): StatusStyle {
    return this.statusStyles[status];
  }

  getBadgeClass(status: DocumentStatus): string {
    const style = this.getStatusStyle(status);
    return style.colorClass
      .replace('border-yellow-500', '')
      .replace('border-blue-500', '')
      .replace('border-emerald-500', '')
      .replace('border-red-500', '')
      .replace('border-l-4', '');
  }

  getFileTypeIcon(fileName: string): string {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf': return 'picture_as_pdf';
      case 'png': case 'jpg': case 'jpeg': return 'image';
      default: return 'article';
    }
  }

  // --- NEW METHODS to emit events when buttons are clicked ---
  onVerify(doc: Document): void { this.verify.emit(doc); }
  onReject(doc: Document): void { this.reject.emit(doc); }
  onSign(doc: Document): void { this.sign.emit(doc); }
}