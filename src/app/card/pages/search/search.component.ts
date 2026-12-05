import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { CardListComponent } from '@card/components/card-list/card-list.component';
import { CardSearchService } from '@card/services/card-search.service';
import { NoResultsComponent } from '@shared/components/search/no-results/no-results.component';
import { InfiniteScrollDirective } from 'ngx-infinite-scroll';

@Component({
  selector: 'app-search',
  imports: [CardListComponent, NoResultsComponent, InfiniteScrollDirective],
  templateUrl: './search.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './search.component.css',
})
export class SearchComponent {
  readonly search = inject(CardSearchService);

  constructor() {
    inject(ActivatedRoute).queryParamMap.pipe(takeUntilDestroyed()).subscribe(params => {
      this.search.start((params.get('q') ?? '').trim());
    });
  }
}
