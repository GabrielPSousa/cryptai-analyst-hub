import os
import boto3
from dotenv import load_dotenv

load_dotenv()

def get_dynamo_client():
    return boto3.client(
        'dynamodb',
        endpoint_url=os.getenv('AWS_ENDPOINT_URL', 'http://localhost:4566'),
        region_name=os.getenv('AWS_DEFAULT_REGION', 'us-east-1'),
        aws_access_key_id=os.getenv('AWS_ACCESS_KEY_ID', 'test'),
        aws_secret_access_key=os.getenv('AWS_SECRET_ACCESS_KEY', 'test')
    )

def update_trade_evaluation(trade_id: str, market_trend: str = "", market_sentiment: str = "", recommended_strategies: str = ""):
    print(f"DEBUG - DynamoDB Update: id={trade_id}, trend={market_trend}, sentiment={market_sentiment}, strategies={recommended_strategies}")
    client = get_dynamo_client()
    table_name = 'TradeEvaluations'
    
    expression_attribute_values = {
        ':status': {'S': 'COMPLETED'},
    }
    update_expression_parts = ["#status_attr = :status"]
    
    if market_trend:
        expression_attribute_values[':mt'] = {'S': market_trend}
        update_expression_parts.append("marketTrend = :mt")
    if market_sentiment:
        expression_attribute_values[':ms'] = {'S': market_sentiment}
        update_expression_parts.append("marketSentiment = :ms")
    if recommended_strategies:
        expression_attribute_values[':rs'] = {'S': recommended_strategies}
        update_expression_parts.append("recommendedStrategies = :rs")
        
    update_expression = "SET " + ", ".join(update_expression_parts)
    expression_attribute_names = {
        '#status_attr': 'status'
    }
    
    client.update_item(
        TableName=table_name,
        Key={'id': {'S': trade_id}},
        UpdateExpression=update_expression,
        ExpressionAttributeNames=expression_attribute_names,
        ExpressionAttributeValues=expression_attribute_values
    )
    print(f"Trade {trade_id} updated in DynamoDB: status=COMPLETED, trend={market_trend}")
