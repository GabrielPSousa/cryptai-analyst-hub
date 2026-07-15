export type TradeAction = 'BUY' | 'SELL' | 'ANALYSIS';
export type TradeStatus = 'PENDING' | 'COMPLETED';

export class TradeSignal {
  constructor(
    public readonly id: string,
    public readonly asset: string,
    public readonly status: TradeStatus,
    public readonly amount?: number,
    public readonly action?: TradeAction,
    public readonly riskScore?: number,
    public readonly reasoning?: string,
    public readonly marketTrend?: string,
    public readonly marketSentiment?: string,
    public readonly recommendedStrategies?: string,
    public readonly createdAt?: string,
  ) {}
}
