import { Component, computed, inject, input, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { CardDetailItem } from '@card/interfaces/card-detail-item.interface';
import { NgIcon } from '@ng-icons/core';
import { EnergyTypeComponent } from '@shared/components/energy-type/energy-type.component';

@Component({
  selector: 'app-card-detail-item',
  imports: [NgIcon, EnergyTypeComponent],
  templateUrl: './card-detail-item.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './card-detail-item.component.css',
})
export class CardDetailItemComponent {
  router = inject(Router);
  detail = input.required<CardDetailItem>();
  param = computed(() => {
    const detail = this.detail();
    if (detail.param) {
      const color = detail.color;
      return `hover:text-${color}-700 hover:underline cursor-pointer`;
    }
    return '';
  });

  goToSearch(param: string | undefined): void {
    if (!param) return;
    this.router.navigate(['/search'], { queryParams: { q: param } });
  }
}
