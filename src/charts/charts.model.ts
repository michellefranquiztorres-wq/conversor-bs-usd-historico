export interface ChartPoint {
  date: string;
  rate: number;
}

export interface HistoricalChart {
  baseCurrency: string;
  quoteCurrency: string;
  points: ChartPoint[];
}
