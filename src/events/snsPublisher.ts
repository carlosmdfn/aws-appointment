import { SNS } from "aws-sdk";
const sns = new SNS();
const topicArn = process.env.SNS_TOPIC_ARN!;

export async function publishAppointment(item: any) {
  await sns
    .publish({
      TopicArn: topicArn,
      Message: JSON.stringify(item),
      MessageAttributes: {
        countryISO: {
          DataType: "String",
          StringValue: item.countryISO,
        },
      },
    })
    .promise();
}
