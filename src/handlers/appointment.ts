import { APIGatewayProxyEvent, SQSEvent } from "aws-lambda";
import { DynamoDB, SNS } from "aws-sdk";

const dynamo = new DynamoDB.DocumentClient();
const sns = new SNS();
const table = process.env.DYNAMO_TABLE!;
const topicArn = process.env.SNS_TOPIC_ARN!;

export const main = async (event: any) => {
  console.log("Event: ", JSON.stringify(event));
  if (event.Records) {
    for (const record of event.Records) {
      const parsed = JSON.parse(record.body);
      const detail = parsed.detail;

      console.log("📌 Return event received:", detail);

      const existing = await dynamo
        .get({
          TableName: table,
          Key: {
            insuredId: detail.insuredId,
            scheduleId: Number(detail.scheduleId),
          },
        })
        .promise();

      if (!existing.Item) {
        console.warn("⚠️ Appointment not found in DynamoDB:", detail.insuredId);
        return { statusCode: 200 };
      }

      await dynamo
        .update({
          TableName: table,
          Key: {
            insuredId: detail.insuredId,
            scheduleId: Number(detail.scheduleId),
          },
          UpdateExpression: "set #st = :s",
          ExpressionAttributeNames: { "#st": "status" },
          ExpressionAttributeValues: { ":s": "completed" },
        })
        .promise();

      console.log("✅ DynamoDB updated to completed:", detail.insuredId);
    }

    return { statusCode: 200 };
  }

  const method = event.httpMethod;

  if (method === "POST") {
    const body = JSON.parse(event.body || "{}");
    const { insuredId, scheduleId, countryISO } = body;

    const item = {
      insuredId,
      scheduleId,
      countryISO,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    await dynamo
      .put({
        TableName: table,
        Item: item,
      })
      .promise();

    await sns
      .publish({
        TopicArn: topicArn,
        Message: JSON.stringify(item),
        MessageAttributes: {
          countryISO: { DataType: "String", StringValue: countryISO },
        },
      })
      .promise();

    return {
      statusCode: 201,
      body: JSON.stringify({ message: "Appointment registered", item }),
    };
  }

  if (method === "GET") {
    const insuredId = event.pathParameters?.insuredId;

    const result = await dynamo
      .query({
        TableName: table,
        KeyConditionExpression: "insuredId = :id",
        ExpressionAttributeValues: { ":id": insuredId },
      })
      .promise();

    return {
      statusCode: 200,
      body: JSON.stringify(result.Items),
    };
  }

  return {
    statusCode: 400,
    body: JSON.stringify({ message: "Unsupported operation" }),
  };
};
