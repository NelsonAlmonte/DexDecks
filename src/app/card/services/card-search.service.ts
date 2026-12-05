import { Injectable, inject, signal } from '@angular/core';
import type { Query } from '@tcgdex/sdk';
import type { CardSummary } from '@card/interfaces/card.interface';
import { CardService } from './card.service';
import { TcgDexService } from './tcgdex.service';

interface SearchSession {
  text: string;
  queries?: Query[] | null;
  branch: number;
  page: number;
  buffered: CardSummary[];
  seen: Set<string>;
}

@Injectable({ providedIn: 'root' })
export class CardSearchService {
  private readonly dex = inject(TcgDexService);
  private readonly cards = inject(CardService);
  private session?: SearchSession;
  readonly results = signal<CardSummary[]>([]);
  readonly loading = signal(false);
  readonly error = signal(false);
  readonly unsupported = signal(false);

  async start(text: string): Promise<void> {
    if (this.session?.text === text) {
      if (this.error()) await this.loadNextPage();
      return;
    }
    this.session = { text, branch: 0, page: 1, buffered: [], seen: new Set() };
    this.results.set([]);
    this.unsupported.set(false);
    this.loading.set(false);
    this.error.set(false);
    await this.loadNextPage();
  }

  async loadNextPage(): Promise<void> {
    const session = this.session;
    if (!session || this.loading()) return;
    if (session.queries === null) return;
    if (session.queries && !session.buffered.length && session.branch >= session.queries.length) return;

    this.loading.set(true);
    this.error.set(false);
    const size = this.cards.PAGE_SIZE;
    try {
      if (session.queries === undefined) session.queries = await this.dex.searchQueries(session.text);
      if (session !== this.session) return;
      const queries = session.queries;
      if (queries === null) {
        this.unsupported.set(true);
        return;
      }
      let { branch, page } = session;
      const buffered = [...session.buffered];
      const newIds = new Set<string>();
      // Fill the visible page across subtype/weakness branches, including overlaps.
      while (buffered.length < size && branch < queries.length) {
        if (session !== this.session) return;
        const rows = await this.dex.list(page, size, queries[branch]);
        for (const card of rows) {
          if (!session.seen.has(card.id) && !newIds.has(card.id)) {
            newIds.add(card.id);
            buffered.push(card);
          }
        }
        if (rows.length < size) {
          branch++;
          page = 1;
        } else {
          page++;
        }
      }
      if (session !== this.session) return;
      const visible = buffered.splice(0, size);
      Object.assign(session, { branch, page, buffered });
      newIds.forEach(id => session.seen.add(id));
      this.results.update(previous => [...previous, ...visible]);
    } catch {
      if (session === this.session) this.error.set(true);
    } finally {
      if (session === this.session) this.loading.set(false);
    }
  }
}
