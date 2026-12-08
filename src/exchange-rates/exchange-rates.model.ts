export interface ExchangeRate {
  id: number;
  baseCurrencyId: number;
  quoteCurrencyId: number;
  rate: number;
  rateDate: string;
  sourceId: number;
}

export interface CreateExchangeRateInput {
  baseCurrencyId: number;
  quoteCurrencyId: number;
  rate: number;
  rateDate: string;
  sourceId: number;
}

export interface Currency {
  id: number;
  code: string;
  name: string;
}
