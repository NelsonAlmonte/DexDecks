import { Component, inject, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CardListComponent } from '@card/components/card-list/card-list.component';
import { CardService } from '@card/services/card.service';
import { NoResultsComponent } from '@shared/components/search/no-results/no-results.component';
import { InfiniteScrollDirective } from 'ngx-infinite-scroll';

@Component({
  selector: 'app-cards',
  imports: [CardListComponent, InfiniteScrollDirective, NoResultsComponent],
  templateUrl: './cards.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './cards.component.css',
})
export class CardsComponent implements OnInit {
  cardService = inject(CardService);

  ngOnInit(): void {
    if (!this.cardService.cards().length) void this.cardService.loadNextPage();
  }
}
