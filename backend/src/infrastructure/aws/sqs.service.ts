import { Injectable } from '@nestjs/common';
import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';
import { IEventPublisher } from '../../domain/trade/event-publisher.interface';
import { TradeSignal } from '../../domain/trade/trade-signal.entity';

@Injectable()
export class SqsService implements IEventPublisher {
  private client: SQSClient;
  private queueUrl: string;

  constructor() {
    const endpoint = process.env.AWS_ENDPOINT_URL || 'http://localhost:4566';
    this.queueUrl = `${endpoint}/000000000000/trade-signals-queue`;
    
    this.client = new SQSClient({
      endpoint,
      region: 'us-east-1',
      credentials: {
        accessKeyId: 'test',
        secretAccessKey: 'test',
      },
    });
  }

  async publish(tradeSignal: TradeSignal): Promise<void> {
    const messageBody = JSON.stringify({
      id: tradeSignal.id,
      asset: tradeSignal.asset,
      amount: tradeSignal.amount,
      action: tradeSignal.action,
      status: tradeSignal.status,
    });

    await this.client.send(
      new SendMessageCommand({
        QueueUrl: this.queueUrl,
        MessageBody: messageBody,
      }),
    );
  }
}
