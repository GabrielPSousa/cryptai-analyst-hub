#!/bin/bash

echo "Inicializando AWS LocalStack..."

# Criando a fila SQS
awslocal sqs create-queue --queue-name trade-signals-queue

# Criando a tabela DynamoDB
awslocal dynamodb create-table \
    --table-name TradeEvaluations \
    --attribute-definitions AttributeName=id,AttributeType=S \
    --key-schema AttributeName=id,KeyType=HASH \
    --billing-mode PAY_PER_REQUEST \
    --region us-east-1

echo "AWS LocalStack inicializado com sucesso!"
