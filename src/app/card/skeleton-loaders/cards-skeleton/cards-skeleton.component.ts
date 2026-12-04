import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-cards-skeleton',
  imports: [],
  templateUrl: './cards-skeleton.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './cards-skeleton.component.css',
})
export class CardsSkeletonComponent {
  iterations = Array.from({ length: 8 });
}
