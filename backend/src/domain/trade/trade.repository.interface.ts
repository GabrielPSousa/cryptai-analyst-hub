import { TradeSignal } from './trade-signal.entity';

export interface ITradeRepository {
  save(tradeSignal: TradeSignal): Promise<void>;
  findById(id: string): Promise<TradeSignal | null>;
  findAll(): Promise<TradeSignal[]>;
}

export const ITradeRepositoryToken = Symbol('ITradeRepository');
