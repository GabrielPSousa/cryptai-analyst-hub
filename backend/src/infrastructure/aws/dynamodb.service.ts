import { Injectable } from '@nestjs/common';
import { DynamoDBClient, PutItemCommand, GetItemCommand, ScanCommand } from '@aws-sdk/client-dynamodb';
import { ITradeRepository } from '../../domain/trade/trade.repository.interface';
import { TradeSignal, TradeAction, TradeStatus } from '../../domain/trade/trade-signal.entity';

@Injectable()
export class DynamoDbService implements ITradeRepository {
  private client: DynamoDBClient;
  private tableName = 'TradeEvaluations';

  constructor() {
    const endpoint = process.env.AWS_ENDPOINT_URL || 'http://localhost:4566';
    this.client = new DynamoDBClient({
      endpoint,
      region: 'us-east-1',
      credentials: {
        accessKeyId: 'test',
        secretAccessKey: 'test',
      },
    });
  }

  async save(tradeSignal: TradeSignal): Promise<void> {
    const item: Record<string, any> = {
      id: { S: tradeSignal.id },
      asset: { S: tradeSignal.asset },
      status: { S: tradeSignal.status },
    };

    if (tradeSignal.amount !== undefined) item.amount = { N: tradeSignal.amount.toString() };
    if (tradeSignal.action !== undefined) item.action = { S: tradeSignal.action };
    if (tradeSignal.riskScore !== undefined && tradeSignal.riskScore !== null) item.riskScore = { N: tradeSignal.riskScore.toString() };
    if (tradeSignal.reasoning !== undefined && tradeSignal.reasoning !== null) item.reasoning = { S: tradeSignal.reasoning };
    if (tradeSignal.marketTrend) item.marketTrend = { S: tradeSignal.marketTrend };
    if (tradeSignal.marketSentiment) item.marketSentiment = { S: tradeSignal.marketSentiment };
    if (tradeSignal.recommendedStrategies) item.recommendedStrategies = { S: tradeSignal.recommendedStrategies };
    if (tradeSignal.createdAt) item.createdAt = { S: tradeSignal.createdAt };

    await this.client.send(
      new PutItemCommand({
        TableName: this.tableName,
        Item: item,
      }),
    );
  }

  async findById(id: string): Promise<TradeSignal | null> {
    const response = await this.client.send(
      new GetItemCommand({
        TableName: this.tableName,
        Key: { id: { S: id } },
      }),
    );

    if (!response.Item) {
      return null;
    }

    return this.mapToEntity(response.Item);
  }

  async findAll(): Promise<TradeSignal[]> {
    const response = await this.client.send(
      new ScanCommand({
        TableName: this.tableName,
      }),
    );

    if (!response.Items) {
      return [];
    }

    const entities = response.Items.map((item) => this.mapToEntity(item));
    return entities.sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });
  }

  private mapToEntity(item: Record<string, any>): TradeSignal {
    return new TradeSignal(
      item.id.S,
      item.asset.S,
      item.status.S as TradeStatus,
      item.amount ? parseFloat(item.amount.N) : undefined,
      item.action ? item.action.S as TradeAction : undefined,
      item.riskScore ? parseFloat(item.riskScore.N) : undefined,
      item.reasoning ? item.reasoning.S : undefined,
      item.marketTrend ? item.marketTrend.S : undefined,
      item.marketSentiment ? item.marketSentiment.S : undefined,
      item.recommendedStrategies ? item.recommendedStrategies.S : undefined,
      item.createdAt ? item.createdAt.S : undefined,
    );
  }
}
