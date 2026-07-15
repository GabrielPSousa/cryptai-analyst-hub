import { Module } from '@nestjs/common';
import { ProcessTradeIntentionUseCase } from './application/trade/process-trade-intention.use-case';
import { DynamoDbService } from './infrastructure/aws/dynamodb.service';
import { SqsService } from './infrastructure/aws/sqs.service';
import { TradeController } from './presentation/controllers/trade.controller';
import { ITradeRepositoryToken } from './domain/trade/trade.repository.interface';
import { IEventPublisherToken } from './domain/trade/event-publisher.interface';

@Module({
  controllers: [TradeController],
  providers: [
    ProcessTradeIntentionUseCase,
    {
      provide: ITradeRepositoryToken,
      useClass: DynamoDbService,
    },
    {
      provide: IEventPublisherToken,
      useClass: SqsService,
    },
  ],
  exports: [ITradeRepositoryToken],
})
export class TradeModule {}
