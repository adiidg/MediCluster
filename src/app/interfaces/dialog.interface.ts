export interface AlertDialogConfig {
  title: string;
  message: string;
}

export interface ConfirmDialogConfig {
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
}

export interface InputDialogConfig {
  title:string;
  message: string;
  label: string;
  inputType: 'text' | 'textarea';
  initialValue?: string;
  placeholder?: string;
  required: boolean;
  confirmText: string;
  cancelText: string;
}