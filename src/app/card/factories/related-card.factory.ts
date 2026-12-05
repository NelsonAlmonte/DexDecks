import { Card } from '@card/interfaces/card.interface';
import { RelatedCard } from '@card/interfaces/related-card.interface';
import { getColor } from '@card/utils/card.utils';

export function generateRelatedCards(card: Card): RelatedCard[] {
  return [
    {
      type: 'set',
      field: 'set.id',
      searchValue: card.set.id,
      text: `More cards from ${card.set.name}`,
      textColor: getColor(card),
    },
    {
      type: 'similar',
      field: 'name',
      searchValue: card.name,
      text: `Similar cards to ${card.name}`,
      textColor: getColor(card),
    },
  ];
}
