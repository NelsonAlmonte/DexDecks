import { Component, computed, inject, input, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { getColor } from '@card/utils/card.utils';
import { Card } from '@card/interfaces/card.interface';

@Component({
  selector: 'app-card-header',
  imports: [],
  templateUrl: './card-header.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './card-header.component.css',
})
export class CardHeaderComponent {
  router = inject(Router);
  card = input.required<Card>();
  class = computed(() => {
    const color = getColor(this.card());
    return `hover:text-${color}-700 hover:underline cursor-pointer`;
  });

  goToSearch(param: string, value: string): void {
    const query = param + JSON.stringify(value);
    this.router.navigate(['/search'], { queryParams: { q: query } });
  }
}
