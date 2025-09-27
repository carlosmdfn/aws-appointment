import { SQSEvent } from "aws-lambda";
import { insertAppointment } from "../repositories/rdsRepo";
import { EventBridge } from "aws-sdk";

const eb = new EventBridge();

export const main = async (event: SQSEvent) => {
  for (const record of event.Records) {
    const message = JSON.parse(record.body);
    console.log("📌 CL - received Message:", message);

    const appointment = JSON.parse(message.Message);
    console.log("📌 CL - received Appointment:", appointment);

    try {
      await insertAppointment(appointment);
      console.log("✅ Inserted into RDS (appointments_cl)");

      await eb
        .putEvents({
          Entries: [
            {
              Source: "appointment.service",
              DetailType: "AppointmentCompleted",
              Detail: JSON.stringify({
                insuredId: appointment.insuredId,
                scheduleId: appointment.scheduleId,
                countryISO: appointment.countryISO,
              }),
              EventBusName: process.env.EVENT_BUS,
            },
          ],
        })
        .promise();

      console.log("📌 Event sent to EventBridge:", appointment.insuredId);
    } catch (err) {
      console.error("❌ Error inserting into RDS CL:", err);
    }
  }

  return { statusCode: 200 };
};
