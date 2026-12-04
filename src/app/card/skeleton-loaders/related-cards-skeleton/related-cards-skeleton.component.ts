import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-related-cards-skeleton',
  imports: [],
  templateUrl: './related-cards-skeleton.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './related-cards-skeleton.component.css',
})
export class RelatedCardsSkeletonComponent {
  iterations = Array.from({ length: 6 });
}
