import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { SearchFormComponent } from '@shared/components/search/search-form/search-form.component';
import { Modal } from 'flowbite';

@Component({
  selector: 'app-search-modal',
  imports: [SearchFormComponent],
  templateUrl: './search-modal.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './search-modal.component.css',
})
export class SearchModalComponent implements AfterViewInit, OnDestroy {
  @ViewChild('dialog') private dialog!: ElementRef<HTMLElement>;
  private modal!: Modal;

  ngAfterViewInit(): void {
    this.modal = new Modal(this.dialog.nativeElement);
  }

  open(): void {
    this.modal.show();
  }

  close(): void {
    this.modal.hide();
  }

  ngOnDestroy(): void {
    if (this.modal.isVisible()) this.close();
    this.modal.destroyAndRemoveInstance();
  }
}
