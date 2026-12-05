import { Component, ChangeDetectionStrategy } from '@angular/core';
import { bootstrapInfoCircle, bootstrapX } from '@ng-icons/bootstrap-icons';
import { NgIcon, provideIcons } from '@ng-icons/core';

@Component({
  selector: 'app-missing-images-alert',
  imports: [NgIcon],
  templateUrl: './missing-images-alert.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    provideIcons({
      bootstrapInfoCircle,
      bootstrapX,
    }),
  ],
})
export class MissingImagesAlertComponent {
  private readonly storageKey = 'dex-decks.missing-images-alert.dismissed';
  private static dismissedInMemory = false;
  protected dismissed = this.readDismissed();

  protected dismiss(): void {
    this.dismissed = true;
    try {
      sessionStorage.setItem(this.storageKey, 'true');
    } catch {
      MissingImagesAlertComponent.dismissedInMemory = true;
    }
  }

  private readDismissed(): boolean {
    try {
      return sessionStorage.getItem(this.storageKey) === 'true';
    } catch {
      return MissingImagesAlertComponent.dismissedInMemory;
    }
  }
}
