import {
  Component,
  inject,
  output,
  QueryList,
  ViewChild,
  ViewChildren,
  ChangeDetectionStrategy
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router } from '@angular/router';
import { TypeFilterComponent } from '@shared/components/search/type-filter/type-filter.component';
import { SearchFilterComponent } from '@shared/components/search/search-filter/search-filter.component';
import { MoreFiltersComponent } from '@shared/components/search/more-filters/more-filters.component';
import {
  EnergyType,
  CardType,
  SearchFilter,
} from '@shared/interfaces/search.interface';
import { energyTypes, cardTypes } from '@shared/data/types.data';
import { provideIcons } from '@ng-icons/core';
import {
  bootstrapCircle,
  bootstrapFunnel,
  bootstrapLightningCharge,
  bootstrapPersonWalking,
} from '@ng-icons/bootstrap-icons';
import { generateFilters } from '@shared/factories/search.factory';

@Component({
  selector: 'app-search-form',
  imports: [
    ReactiveFormsModule,
    TypeFilterComponent,
    SearchFilterComponent,
    MoreFiltersComponent,
  ],
  templateUrl: './search-form.component.html',
  styleUrl: './search-form.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    provideIcons({
      bootstrapCircle,
      bootstrapPersonWalking,
      bootstrapLightningCharge,
      bootstrapFunnel,
    }),
  ],
})
export class SearchFormComponent {
  readonly closeRequested = output<void>();
  router = inject(Router);
  searchForm = new FormGroup({
    name: new FormControl(''),
    moreFilters: new FormGroup({
      set: new FormControl(''),
      subtype: new FormControl(''),
      rarity: new FormControl(''),
      artist: new FormControl(''),
    }),
    energyTypes: new FormGroup({}),
    cardTypes: new FormGroup({}),
  });
  energyTypes: EnergyType[] = energyTypes;
  cardTypes: CardType[] = cardTypes;
  @ViewChildren(TypeFilterComponent)
  typeFilters!: QueryList<TypeFilterComponent>;
  @ViewChild(MoreFiltersComponent) searchFilters!: MoreFiltersComponent;
  filters: SearchFilter[] = generateFilters(this.formGroup('moreFilters'));

  formControl(control: string): FormControl {
    return this.searchForm.get(control) as FormControl;
  }

  formGroup(group: string): FormGroup {
    return this.searchForm.get(group) as FormGroup;
  }

  doSearch(): void {
    const name = this.searchForm.controls.name.value?.trim();
    const nameFilter = name ? 'name:' + JSON.stringify(name + '*') : '';
    const query = [nameFilter, this.searchFilters.buildParam(), ...this.typeFilters.map(f => f.buildParam())]
      .filter(Boolean).join(' ');
    this.closeRequested.emit();
    if (!query) return;
    this.router.navigate(['/search'], { queryParams: { q: query } });
  }
}
