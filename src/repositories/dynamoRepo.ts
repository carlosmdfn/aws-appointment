import { DynamoDB } from "aws-sdk";
import { Appointment } from "../models/appointment";

const dynamo = new DynamoDB.DocumentClient();
const tableName = process.env.DYNAMO_TABLE!;

export async function saveAppointment(item: Appointment) {
  await dynamo.put({ TableName: tableName, Item: item }).promise();
}

export async function getAppointmentsByInsuredId(insuredId: string) {
  const result = await dynamo
    .query({
      TableName: tableName,
      KeyConditionExpression: "insuredId = :id",
      ExpressionAttributeValues: { ":id": insuredId },
    })
    .promise();

  return result.Items || [];
}
