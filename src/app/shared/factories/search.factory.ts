import { FormControl, FormGroup } from '@angular/forms';
import { SearchFilter } from '@shared/interfaces/search.interface';

export function generateFilters(formGroup: FormGroup): SearchFilter[] {
  return [
    {
      filter: {
        labelName: 'Set name',
        endpoint: 'sets',
        searchParam: 'set.name',
      },
      formControl: formGroup.get('set') as FormControl,
    },
    {
      filter: {
        labelName: 'Subtype',
        endpoint: 'subtypes',
        searchParam: 'subtypes',
      },
      formControl: formGroup.get('subtype') as FormControl,
    },
    {
      filter: {
        labelName: 'Rarity',
        endpoint: 'rarities',
        searchParam: 'rarity',
      },
      formControl: formGroup.get('rarity') as FormControl,
    },
    {
      filter: {
        labelName: 'Artist',
        searchParam: 'artist',
      },
      formControl: formGroup.get('artist') as FormControl,
    },
  ];
}
