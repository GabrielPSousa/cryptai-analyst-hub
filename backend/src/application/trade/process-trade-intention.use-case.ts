import { Inject, Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import type { ITradeRepository } from '../../domain/trade/trade.repository.interface';
import { ITradeRepositoryToken } from '../../domain/trade/trade.repository.interface';
import type { IEventPublisher } from '../../domain/trade/event-publisher.interface';
import { IEventPublisherToken } from '../../domain/trade/event-publisher.interface';
import { TradeSignal, TradeAction } from '../../domain/trade/trade-signal.entity';

export interface ProcessTradeIntentionDto {
  asset: string;
  amount?: number;
  action?: TradeAction;
}

@Injectable()
export class ProcessTradeIntentionUseCase {
  constructor(
    @Inject(ITradeRepositoryToken)
    private readonly tradeRepository: ITradeRepository,
    @Inject(IEventPublisherToken)
    private readonly eventPublisher: IEventPublisher,
  ) {}

  async execute(dto: ProcessTradeIntentionDto): Promise<string> {
    const id = uuidv4();
    const tradeSignal = new TradeSignal(
      id,
      dto.asset,
      'PENDING',
      dto.amount,
      dto.action,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      new Date().toISOString(),
    );

    await this.tradeRepository.save(tradeSignal);
    await this.eventPublisher.publish(tradeSignal);

    return id;
  }
}
