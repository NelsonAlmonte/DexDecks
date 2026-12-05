import {
  Component,
  inject,
  signal,
  DestroyRef,
  OnInit,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, from, of, switchMap } from 'rxjs';
import { Card } from '@card/interfaces/card.interface';
import { ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { TcgDexService } from '@card/services/tcgdex.service';
import { CardDetailComponent } from '@card/components/card-info/card-detail/card-detail.component';
import { CardHeaderComponent } from '@card/components/card-info/card-header/card-header.component';
import { CardSkeletonComponent } from '@card/skeleton-loaders/card-skeleton/card-skeleton.component';
import { CombatDetailComponent } from '@card/components/card-info/combat-detail/combat-detail.component';
import { InfoTabsComponent } from '@card/components/card-info/info-tabs/info-tabs.component';
import { CardItemComponent } from '@card/components/card-item/card-item.component';
import { getColor } from '@card/utils/card.utils';
import { ErrorMessageComponent } from '@shared/components/error-message/error-message.component';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { bootstrapChevronLeft } from '@ng-icons/bootstrap-icons';

@Component({
  selector: 'app-card',
  imports: [
    CardDetailComponent,
    CardHeaderComponent,
    CardSkeletonComponent,
    CombatDetailComponent,
    InfoTabsComponent,
    CardItemComponent,
    ErrorMessageComponent,
    NgIcon,
  ],
  templateUrl: './card.component.html',
  styleUrl: './card.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    provideIcons({
      bootstrapChevronLeft,
    }),
  ],
})
export class CardComponent implements OnInit {
  route = inject(ActivatedRoute);
  location = inject(Location);
  private readonly dex = inject(TcgDexService);
  private readonly destroyRef = inject(DestroyRef);
  card = signal<Card | null>(null);
  hasError = signal(false);
  notFound = signal(false);

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          this.card.set(null);
          this.hasError.set(false);

          this.notFound.set(false);
          return from(this.dex.get(params.get('id')!)).pipe(catchError(() => {
            this.hasError.set(true);
            return of(null);
          }));
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((card) => {
        this.card.set(card);
        this.notFound.set(!card && !this.hasError());
      });
  }

  getColor(): string {
    return getColor(this.card()!);
  }
}
