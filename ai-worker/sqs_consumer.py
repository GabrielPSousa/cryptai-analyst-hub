import os
import boto3
from dotenv import load_dotenv

load_dotenv()

def get_sqs_client():
    return boto3.client(
        'sqs',
        endpoint_url=os.getenv('AWS_ENDPOINT_URL', 'http://localhost:4566'),
        region_name=os.getenv('AWS_DEFAULT_REGION', 'us-east-1'),
        aws_access_key_id=os.getenv('AWS_ACCESS_KEY_ID', 'test'),
        aws_secret_access_key=os.getenv('AWS_SECRET_ACCESS_KEY', 'test')
    )

def get_queue_url(client, queue_name='trade-signals-queue'):
    try:
        response = client.get_queue_url(QueueName=queue_name)
        return response['QueueUrl']
    except Exception:
        # Fallback to standard URL format if get_queue_url fails
        return f"{os.getenv('AWS_ENDPOINT_URL', 'http://localhost:4566')}/000000000000/{queue_name}"

def receive_messages(client, queue_url, max_messages=1, wait_time_seconds=20):
    response = client.receive_message(
        QueueUrl=queue_url,
        MaxNumberOfMessages=max_messages,
        WaitTimeSeconds=wait_time_seconds,
        AttributeNames=['All'],
        MessageAttributeNames=['All']
    )
    return response.get('Messages', [])

def delete_message(client, queue_url, receipt_handle):
    client.delete_message(
        QueueUrl=queue_url,
        ReceiptHandle=receipt_handle
    )
