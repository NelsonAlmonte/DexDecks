import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { CardItemComponent } from '@card/components/card-item/card-item.component';
import { MissingImagesAlertComponent } from '@card/components/missing-images-alert/missing-images-alert.component';
import { CardSummary } from '@card/interfaces/card.interface';
import { CardsSkeletonComponent } from '@card/skeleton-loaders/cards-skeleton/cards-skeleton.component';
import { ErrorMessageComponent } from '@shared/components/error-message/error-message.component';

@Component({
  selector: 'app-card-list',
  imports: [MissingImagesAlertComponent, CardItemComponent, CardsSkeletonComponent, ErrorMessageComponent],
  templateUrl: './card-list.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './card-list.component.css',
})
export class CardListComponent {
  cards = input.required<CardSummary[]>();
  isLoading = input.required<boolean>();
  hasError = input.required<boolean>();
}
