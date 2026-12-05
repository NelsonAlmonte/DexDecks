import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Card, CardSummary, Response, Set } from '@card/interfaces/card.interface';
import { SearchConfig } from '@shared/interfaces/search.interface';
import { catchError, from, map, Observable, of, switchMap } from 'rxjs';
import { TcgDexService } from './tcgdex.service';

@Injectable({ providedIn: 'root' })
export class CardService {
  private readonly dex = inject(TcgDexService);
  http = inject(HttpClient);
  cards = signal<CardSummary[]>([]);
  catalogLoading = signal(false);
  catalogError = signal(false);
  private nextPage = 1;
  private hasMore = true;
  searchResults = signal<Record<string, Card[]>>({});
  filter = signal<Card[] | Set[] | string[]>([]);
  isLoading = signal(false);
  hasError = signal(false);
  readonly PAGE_SIZE = 12;

  async loadNextPage(): Promise<void> {
    if (this.catalogLoading() || !this.hasMore) return;
    this.catalogLoading.set(true);
    this.catalogError.set(false);
    try {
      const page = await this.dex.list(this.nextPage, this.PAGE_SIZE);
      this.cards.update(cards => [...cards, ...page]);
      this.nextPage++;
      this.hasMore = page.length === this.PAGE_SIZE;
    } catch {
      this.catalogError.set(true);
    } finally {
      this.catalogLoading.set(false);
    }
  }

  fetchCard(id: string): Observable<Card> {
    return from(this.dex.get(id)).pipe(switchMap(card => {
      if (card) return of(card);
      // Older bookmarks and results from the legacy search can use different IDs.
      return this.http.get<Response<Card>>(
        `https://api.pokemontcg.io/v2/cards/${encodeURIComponent(id)}`
      ).pipe(map(response => response.data));
    }));
  }

  searchCards(config: SearchConfig): void {
    this.isLoading.set(true);
    this.hasError.set(false);

    const observable = this.http.get<Response<Card[]>>(
      `https://api.pokemontcg.io/v2/cards`,
      {
        params: {
          q: config.params,
          page: config.page.toString(),
          pageSize: config.pageSize.toString(),
        },
      }
    );

    this.catchErrors(observable).subscribe((response) => {
      if (response) {
        this.searchResults.update((results) => ({
          ...results,
          [config.type]: results[config.type]
            ? [...results[config.type], ...response.data]
            : response.data,
        }));
        this.isLoading.set(false);
      } else {
        this.hasError.set(true);
      }
    });
  }

  search(endpoint: string, param?: string): void {
    this.isLoading.set(true);
    this.hasError.set(false);
    this.filter.set([]);

    const observable = this.http.get<Response<Card[] | Set[] | string[]>>(
      `https://api.pokemontcg.io/v2/${endpoint}?q=${param}&pageSize=10`
    );

    this.catchErrors(observable).subscribe((response) => {
      if (response) {
        this.filter.set(response.data);
        this.isLoading.set(false);
      } else {
        this.hasError.set(true);
      }
    });
  }

  catchErrors<T>(observable: Observable<T>): Observable<T | null> {
    return observable.pipe(
      catchError((error) => {
        this.isLoading.set(false);
        this.hasError.set(true);
        return of(null);
      })
    );
  }
}
