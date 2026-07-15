import { Controller, Post, Get, Body, Param, HttpCode, HttpStatus, Inject, NotFoundException } from '@nestjs/common';
import { ProcessTradeIntentionUseCase } from '../../application/trade/process-trade-intention.use-case';
import type { ITradeRepository } from '../../domain/trade/trade.repository.interface';
import { ITradeRepositoryToken } from '../../domain/trade/trade.repository.interface';
import { TradeAction } from '../../domain/trade/trade-signal.entity';

class CreateTradeDto {
  asset: string;
  amount?: number;
  action?: TradeAction;
}

@Controller('api/trades')
export class TradeController {
  constructor(
    private readonly processTradeIntentionUseCase: ProcessTradeIntentionUseCase,
    @Inject(ITradeRepositoryToken)
    private readonly tradeRepository: ITradeRepository,
  ) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  async createTrade(@Body() body: CreateTradeDto) {
    const id = await this.processTradeIntentionUseCase.execute(body);
    return { id };
  }

  @Get()
  async getTrades() {
    return this.tradeRepository.findAll();
  }

  @Get(':id')
  async getTradeById(@Param('id') id: string) {
    const trade = await this.tradeRepository.findById(id);
    if (!trade) {
      throw new NotFoundException(`Trade with ID ${id} not found`);
    }
    return trade;
  }
}
