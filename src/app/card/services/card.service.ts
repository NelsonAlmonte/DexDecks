import { inject, Injectable, signal } from '@angular/core';
import { CardSummary } from '@card/interfaces/card.interface';
import { TcgDexService } from '@card/services/tcgdex.service';

@Injectable({ providedIn: 'root' })
export class CardService {
  private readonly dex = inject(TcgDexService);
  cards = signal<CardSummary[]>([]);
  catalogLoading = signal(false);
  catalogError = signal(false);
  private nextPage = 1;
  private hasMore = true;
  readonly PAGE_SIZE = 12;

  async loadNextPage(): Promise<void> {
    if (this.catalogLoading() || !this.hasMore) return;

    this.catalogLoading.set(true);
    this.catalogError.set(false);

    try {
      const page = await this.dex.list(this.nextPage, this.PAGE_SIZE);

      this.cards.update((cards) => [...cards, ...page]);
      this.nextPage++;
      this.hasMore = page.length === this.PAGE_SIZE;
    } catch {
      this.catalogError.set(true);
    } finally {
      this.catalogLoading.set(false);
    }
  }

}
