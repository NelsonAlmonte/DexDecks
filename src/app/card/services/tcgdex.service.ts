import { Injectable } from '@angular/core';
import TCGdex, { Query, type CardResume } from '@tcgdex/sdk';
import { Card, CardSummary } from '@card/interfaces/card.interface';
import { searchQueries, suggestions } from '@card/utils/tcgdex-search';
import type { SuggestionSource } from '@shared/interfaces/search.interface';
import { toCard, toCardSummary } from '@card/utils/tcgdex-card';

@Injectable({ providedIn: 'root' })
export class TcgDexService {
  private readonly sdk = new TCGdex('en');

  async list(
    page: number,
    size: number,
    query = new Query(),
  ): Promise<CardSummary[]> {
    // card.list() treats a non-200 client response as an empty page.
    const cards = await this.sdk.fetchWithQuery<CardResume[]>(
      ['cards'],
      [...query.params, ...new Query().paginate(page, size).params],
    );

    if (!Array.isArray(cards)) throw new Error('Unable to load cards');

    return cards.map(toCardSummary);
  }

  async get(id: string): Promise<Card | null> {
    const card = await this.sdk.fetch('cards', encodeURIComponent(id));

    if (!card) return null;
    // Series and release date are only present on the full set.
    const set = await this.sdk
      .fetch('sets', encodeURIComponent(card.set.id))
      .catch(() => undefined);

    return toCard(card, set);
  }

  searchQueries(text: string): Promise<Query[] | null> {
    return searchQueries(this.sdk, text);
  }

  suggest(source: SuggestionSource, value: string): Promise<string[]> {
    return suggestions(this.sdk, source, value);
  }

  related(field: 'set.id' | 'name', value: string): Promise<CardSummary[]> {
    return this.list(1, 6, new Query().equal(field, value));
  }
}
