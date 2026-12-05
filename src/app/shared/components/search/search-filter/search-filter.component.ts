import {
  AfterViewInit, ChangeDetectionStrategy, Component, DestroyRef, ElementRef,
  inject, input, OnDestroy, signal, ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { catchError, EMPTY, map, of, switchMap, timer } from 'rxjs';
import { Dropdown } from 'flowbite';
import { TcgDexService } from '@card/services/tcgdex.service';
import { Filter } from '@shared/interfaces/search.interface';
import { SearchFilterSkeletonComponent } from '@shared/skeleton-loaders/search-filter-skeleton/search-filter-skeleton.component';

@Component({
  selector: 'app-search-filter',
  imports: [ReactiveFormsModule, SearchFilterSkeletonComponent],
  templateUrl: './search-filter.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './search-filter.component.css',
})
export class SearchFilterComponent implements AfterViewInit, OnDestroy {
  private readonly dex = inject(TcgDexService);
  private readonly destroyRef = inject(DestroyRef);
  private dropdown?: Dropdown;
  control = input.required<FormControl>();
  options = input.required<Filter>();
  names = signal<string[]>([]);
  loading = signal(false);
  error = signal(false);
  @ViewChild('input') inputEl!: ElementRef<HTMLInputElement>;
  @ViewChild('dropdown') dropdownEl!: ElementRef<HTMLDivElement>;

  ngAfterViewInit(): void {
    const source = this.options().endpoint;
    if (!source) return;
    this.dropdown = new Dropdown(this.dropdownEl.nativeElement, this.inputEl.nativeElement, {
      placement: 'bottom-start', triggerType: 'none',
    });
    this.control().valueChanges.pipe(
      switchMap(raw => {
        const value = String(raw ?? '').trim();
        this.names.set([]);
        this.error.set(false);
        this.loading.set(!!value);
        if (!value) {
          this.dropdown?.hide();
          return EMPTY;
        }
        if (!this.dropdown?.isVisible()) this.dropdown?.show();
        return timer(300).pipe(
          switchMap(() => this.dex.suggest(source, value)),
          map(names => ({ names, error: false })),
          catchError(() => of({ names: [], error: true }))
        );
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(result => {
      this.names.set(result.names);
      this.error.set(result.error);
      this.loading.set(false);
    });
  }

  select(name: string): void {
    this.control().setValue(name, { emitEvent: false });
    this.dropdown?.hide();
  }

  buildParam(): string | undefined {
    const value = String(this.control().value ?? '').trim();
    if (value) return this.options().searchParam + ':' + JSON.stringify(value + '*');
    return undefined;
  }

  ngOnDestroy(): void {
    if (this.dropdown?.isVisible()) this.dropdown.hide();
    this.dropdown?.destroyAndRemoveInstance();
  }
}
