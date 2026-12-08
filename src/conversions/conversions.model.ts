
export interface ConversionInput {
  amount: number;
  sourceCurrency: string;
  targetCurrency: string;
}

export interface ConversionResult extends ConversionInput {
  id: number;
  exchangeRate: number;
  convertedAmount: number;
  date: string;
}

