import { Component, computed, inject, input, signal, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { CardSummary } from '@card/interfaces/card.interface';
import { bootstrapZoomIn } from '@ng-icons/bootstrap-icons';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  IAlbum,
  Lightbox,
  LightboxConfig,
  LightboxModule,
} from '@pierresh/ngx-lightbox';

@Component({
  selector: 'app-card-item',
  imports: [NgIcon, LightboxModule],
  templateUrl: './card-item.component.html',
  styleUrl: './card-item.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    provideIcons({
      bootstrapZoomIn,
    }),
  ],
})
export class CardItemComponent {
  router = inject(Router);
  lightbox = inject(Lightbox);
  lightboxConfig = inject(LightboxConfig);
  card = input.required<CardSummary>();
  allowNavigation = input(true);
  failedThumbnail = signal<string | undefined>(undefined);
  images = computed(() => {
    const images = this.card().images;
    return images?.small === this.failedThumbnail() ? undefined : images;
  });

  goToCard(): void {
    if (!this.allowNavigation()) return;
    this.router.navigate(['/card', this.card().id]);
  }

  viewImage(event: Event): void {
    event.stopPropagation();
    const images = this.images();
    if (!images) return;
    this.lightboxConfig.fadeDuration = 0.1;
    this.lightboxConfig.resizeDuration = 0;
    this.lightboxConfig.disableScrolling = true;
    this.lightboxConfig.centerVertically = true;
    this.lightboxConfig.enableTransition = false;
    const album: IAlbum[] = [
      {
        src: images.large,
        thumb: images.small,
        caption: this.card().name,
      },
    ];
    this.lightbox.open(album, 0);
  }
}
