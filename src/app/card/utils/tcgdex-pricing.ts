import type { Card, TcgPrices } from '@card/interfaces/card.interface';

// SDK 2.9 returns the API's pricing object but does not declare it in its card type.
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function price(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

export function readPricing(pricing: unknown): Pick<Card, 'tcgplayer' | 'cardmarket'> {
  const result: Pick<Card, 'tcgplayer' | 'cardmarket'> = {};
  if (!isRecord(pricing)) return result;
  const tcg = pricing['tcgplayer'];
  if (isRecord(tcg) && tcg['unit'] === 'USD') {
    const prices: TcgPrices = {};
    for (const [variant, entry] of Object.entries(tcg)) {
      if (!isRecord(entry)) continue;
      const values = {
        low: price(entry['lowPrice']), mid: price(entry['midPrice']),
        high: price(entry['highPrice']), market: price(entry['marketPrice']),
      };
      if (Object.values(values).every(value => value === undefined)) continue;
      const product = price(entry['productId']);
      prices[variant] = { ...values, url: product ? `https://www.tcgplayer.com/product/${product}` : undefined };
    }
    if (Object.keys(prices).length) result.tcgplayer = { prices };
  }
  const market = pricing['cardmarket'];
  if (isRecord(market) && market['unit'] === 'EUR') {
    const prices = {
      lowPrice: price(market['low']), avg1: price(market['avg1']),
      avg7: price(market['avg7']), avg30: price(market['avg30']),
      reverseHoloLow: price(market['low-holo']), reverseHoloAvg1: price(market['avg1-holo']),
      reverseHoloAvg7: price(market['avg7-holo']), reverseHoloAvg30: price(market['avg30-holo']),
    };
    if (Object.values(prices).some(value => value !== undefined)) {
      const product = price(market['idProduct']);
      result.cardmarket = {
        prices, foilLabel: 'Foil',
        url: product ? `https://www.cardmarket.com/en/Pokemon/Products?idProduct=${product}` : undefined,
      };
    }
  }
  return result;
}
