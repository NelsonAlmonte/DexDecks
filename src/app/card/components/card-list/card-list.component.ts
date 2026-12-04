import { Component, inject, input, ChangeDetectionStrategy } from '@angular/core';
import { CardItemComponent } from '@card/components/card-item/card-item.component';
import { Card } from '@card/interfaces/card.interface';
import { CardService } from '@card/services/card.service';
import { CardsSkeletonComponent } from '@card/skeleton-loaders/cards-skeleton/cards-skeleton.component';
import { ErrorMessageComponent } from '@shared/components/error-message/error-message.component';

@Component({
  selector: 'app-card-list',
  imports: [CardItemComponent, CardsSkeletonComponent, ErrorMessageComponent],
  templateUrl: './card-list.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './card-list.component.css',
})
export class CardListComponent {
  cardService = inject(CardService);
  cards = input.required<Card[]>();
}
