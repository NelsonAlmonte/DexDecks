import { Component, computed, inject, input, signal, effect, ChangeDetectionStrategy } from '@angular/core';
import { CardItemComponent } from '@card/components/card-item/card-item.component';
import { RelatedCardsSkeletonComponent } from '@card/skeleton-loaders/related-cards-skeleton/related-cards-skeleton.component';
import { generateRelatedCards } from '@card/factories/related-card.factory';
import { Card, CardSummary } from '@card/interfaces/card.interface';
import { TcgDexService } from '@card/services/tcgdex.service';
import { ErrorMessageComponent } from '@shared/components/error-message/error-message.component';

@Component({
  selector: 'app-related-cards',
  imports: [RelatedCardsSkeletonComponent, CardItemComponent, ErrorMessageComponent],
  templateUrl: './related-cards.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './related-cards.component.css',
})
export class RelatedCardsComponent {
  private readonly dex = inject(TcgDexService);
  card = input.required<Card>();
  relatedCards = computed(() => generateRelatedCards(this.card()));
  results = signal<Record<string, CardSummary[] | null>>({});

  constructor() {
    effect(onCleanup => {
      let active = true;
      onCleanup(() => { active = false; });
      this.results.set({});
      for (const group of this.relatedCards()) {
        const update = (cards: CardSummary[] | null) => {
          if (active) this.results.update(results => ({ ...results, [group.type]: cards }));
        };
        this.dex.related(group.field, group.searchValue).then(update, () => update(null));
      }
    });
  }
}
