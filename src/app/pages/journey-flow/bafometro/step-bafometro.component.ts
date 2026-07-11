import { Component, EventEmitter, Input, Output, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-step-bafometro',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './step-bafometro.component.html',
  styleUrl: './step-bafometro.component.scss',
})
export class StepBafometro {
  @Input() bafometroFile: File | null = null;
  @Output() bafometroFileChange = new EventEmitter<File | null>();

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    if (file) {
      this.bafometroFileChange.emit(file);
    }
  }

  triggerFileInput() {
    this.fileInput.nativeElement.click();
  }
}
