import time
import json
from sqs_consumer import get_sqs_client, get_queue_url, receive_messages, delete_message
from dynamo_updater import update_trade_evaluation
from agent_graph import graph

def main():
    print("Iniciando AI Worker...")
    
    sqs_client = get_sqs_client()
    queue_url = get_queue_url(sqs_client)
    
    print(f"Monitorando fila SQS: {queue_url}")
    
    while True:
        try:
            print("Aguardando novas mensagens (long polling)...")
            messages = receive_messages(sqs_client, queue_url, max_messages=1, wait_time_seconds=10)
            
            for msg in messages:
                print("Mensagem recebida! Processando...")
                body_str = msg.get('Body', '{}')
                body = json.loads(body_str)
                
                trade_id = body.get('id')
                asset = body.get('asset')
                amount = float(body.get('amount', 0))
                action = body.get('action')
                
                if not trade_id:
                    print("Mensagem inválida: ID ausente. Deletando da fila...")
                    delete_message(sqs_client, queue_url, msg['ReceiptHandle'])
                    continue
                
                print(f"Executando LangGraph para o Trade ID: {trade_id} (Asset: {asset})")
                inputs = {
                    "trade_id": trade_id,
                    "asset": asset,
                    "historical_data": "",
                    "market_trend": "",
                    "market_sentiment": "",
                    "recommended_strategies": ""
                }
                
                outputs = graph.invoke(inputs)
                print(f"DEBUG - LangGraph outputs: {outputs}")
                
                # Atualizar o DynamoDB
                update_trade_evaluation(
                    trade_id=trade_id,
                    market_trend=outputs.get('market_trend', ''),
                    market_sentiment=outputs.get('market_sentiment', ''),
                    recommended_strategies=outputs.get('recommended_strategies', '')
                )
                
                # Deletar mensagem da fila
                delete_message(sqs_client, queue_url, msg['ReceiptHandle'])
                print(f"Mensagem {trade_id} processada e deletada da fila SQS.")
                
        except Exception as e:
            print(f"Erro no loop principal do Worker: {e}")
            time.sleep(5)

if __name__ == '__main__':
    main()
