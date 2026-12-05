import type { Card as DexCard, CardResume, Set as DexSet } from '@tcgdex/sdk';
import type {
  Card,
  CardSummary,
  Legalities,
} from '@card/interfaces/card.interface';
import { readPricing } from './tcgdex-pricing';

export function toCardSummary(card: CardResume): CardSummary {
  return {
    id: card.id,
    name: card.name,
    images: card.image
      ? {
          small: `${card.image}/low.webp`,
          large: `${card.image}/high.webp`,
        }
      : undefined,
  };
}

export function toCard(card: DexCard, set?: DexSet): Card {
  const legalities: Legalities = {};

  for (const format of ['standard', 'expanded'] as const) {
    const legal = card.legal?.[format];

    if (typeof legal === 'boolean')
      legalities[format] = legal ? 'Legal' : 'Not Legal';
  }

  return {
    ...toCardSummary(card),
    supertype: card.category === 'Pokemon' ? 'Pokémon' : card.category,
    subtypes: [
      card.stage,
      card.suffix,
      card.trainerType,
      card.energyType,
    ].filter((value): value is string => !!value),
    types: card.types ?? [],
    hp: card.hp?.toString(),
    evolvesFrom: card.evolveFrom,
    nationalPokedexNumbers: card.dexId,
    artist: card.illustrator,
    rarity: card.rarity,
    number: String(card.localId),
    set: {
      id: card.set.id,
      name: card.set.name,
      printedTotal: card.set.cardCount?.official,
      total: card.set.cardCount?.total,
      series: set?.serie?.name,
      releaseDate: set?.releaseDate,
    },
    legalities,
    rules: card.effect ? [card.effect] : undefined,
    abilities: card.abilities?.map(({ type, name, effect }) => ({
      type,
      name,
      text: effect,
    })),
    attacks: card.attacks?.map((attack) => ({
      name: attack.name,
      cost: attack.cost ?? [],
      convertedEnergyCost: attack.cost?.length ?? 0,
      damage: attack.damage?.toString() ?? '',
      text: attack.effect ?? '',
    })),
    weaknesses: card.weaknesses,
    resistances: card.resistances,
    convertedRetreatCost: card.retreat,
    retreatCost: card.retreat
      ? Array<string>(card.retreat).fill('Colorless')
      : undefined,
    ...readPricing('pricing' in card ? card.pricing : undefined),
  };
}
