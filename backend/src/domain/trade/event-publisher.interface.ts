import { TradeSignal } from './trade-signal.entity';

export interface IEventPublisher {
  publish(tradeSignal: TradeSignal): Promise<void>;
}

export const IEventPublisherToken = Symbol('IEventPublisher');
