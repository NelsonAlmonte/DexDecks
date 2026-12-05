import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { CardSummary } from '@card/interfaces/card.interface';
import { CardService } from './card.service';
import { TcgDexService } from './tcgdex.service';

describe('CardService catalog', () => {
  it('requests one summary page at a time, retries the failed page and stops at the end', async () => {
    const dex = jasmine.createSpyObj<TcgDexService>('TCGdex', ['list', 'get']);
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), { provide: TcgDexService, useValue: dex }],
    });
    const service = TestBed.inject(CardService);
    const firstPage = Array.from({ length: 12 }, (_, i) => ({ id: String(i), name: 'Card ' + i }));
    let finish!: (cards: CardSummary[]) => void;
    dex.list.and.returnValue(new Promise(resolve => { finish = resolve; }));

    const loading = service.loadNextPage();
    await service.loadNextPage();
    expect(dex.list.calls.allArgs()).toEqual([[1, 12]]);
    finish(firstPage);
    await loading;
    dex.list.and.rejectWith(new Error('offline'));
    await service.loadNextPage();
    expect(service.catalogError()).toBeTrue();
    expect(service.cards()).toEqual(firstPage);

    dex.list.and.resolveTo([{ id: 'last', name: 'Last' }]);
    await service.loadNextPage();
    await service.loadNextPage();
    expect(dex.list.calls.allArgs()).toEqual([[1, 12], [2, 12], [2, 12]]);
    expect(service.cards().length).toBe(13);
    expect(service.catalogError()).toBeFalse();
    expect(dex.get).not.toHaveBeenCalled();
  });
});
