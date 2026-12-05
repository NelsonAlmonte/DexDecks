export interface Market {
  text: string;
  currencySign: string;
  items: MarketVariant[];
}

export interface MarketVariant {
  label: string;
  value?: number | null;
  url?: string;
  metrics: { label: string; value?: number | null }[];
}
