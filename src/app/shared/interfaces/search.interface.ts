import { FormControl } from '@angular/forms';

export interface SearchFilter {
  filter: Filter;
  formControl: FormControl;
}

export type SuggestionSource = 'cards' | 'sets' | 'subtypes' | 'rarities';

export interface Filter {
  labelName: string;
  control?: string;
  endpoint?: SuggestionSource;
  searchParam?: string;
}

export interface EnergyType {
  name: string;
  color: string;
}

export interface CardType {
  name: string;
  color: string;
  icon: string;
}
