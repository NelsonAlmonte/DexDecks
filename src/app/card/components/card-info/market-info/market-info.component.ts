import { Component, computed, input, ChangeDetectionStrategy } from '@angular/core';
import { Card } from '@card/interfaces/card.interface';
import { Market, MarketVariant } from '@card/interfaces/market.interface';
import { getColor } from '@card/utils/card.utils';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { bootstrapBoxArrowUpRight } from '@ng-icons/bootstrap-icons';
import { NoResultsComponent } from '@shared/components/search/no-results/no-results.component';

@Component({
  selector: 'app-market-info',
  imports: [NoResultsComponent, NgIcon],
  templateUrl: './market-info.component.html',
  styleUrl: './market-info.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [provideIcons({ bootstrapBoxArrowUpRight })],
})
export class MarketInfoComponent {
  card = input.required<Card>();
  color = computed(() => getColor(this.card()));

  markets = computed(() => {
    const { tcgplayer, cardmarket } = this.card();
    const markets: Market[] = [];
    if (tcgplayer) {
      const items = Object.entries(tcgplayer.prices).map(([type, prices]) => ({
        label: type.replace(/-/g, ' ').replace(/([a-z0-9])([A-Z])/g, '$1 $2'),
        value: prices.market,
        url: prices.url ?? tcgplayer.url,
        metrics: [
          { label: 'Low', value: prices.low },
          { label: 'Mid', value: prices.mid },
          { label: 'High', value: prices.high },
        ],
      }));
      if (items.length) markets.push({ text: 'TCG Player', currencySign: '$', items });
    }
    if (cardmarket) {
      const p = cardmarket.prices;
      const items: MarketVariant[] = [
        { label: 'Normal', value: p.lowPrice, url: cardmarket.url, metrics: [
          { label: '1 day avg', value: p.avg1 }, { label: '7 day avg', value: p.avg7 },
          { label: '30 day avg', value: p.avg30 },
        ] },
        { label: cardmarket.foilLabel ?? 'Reverse Holo', value: p.reverseHoloLow, url: cardmarket.url, metrics: [
          { label: '1 day avg', value: p.reverseHoloAvg1 }, { label: '7 day avg', value: p.reverseHoloAvg7 },
          { label: '30 day avg', value: p.reverseHoloAvg30 },
        ] },
      ];
      const available = items.filter(item => item.value != null || item.metrics.some(m => m.value != null));
      if (available.length) markets.push({ text: 'CardMarket', currencySign: '€', items: available });
    }
    return markets;
  });
}
