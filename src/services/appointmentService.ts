import { Appointment } from "../models/appointment";

export class AppointmentService {
  createAppointment(data: any): Appointment {
    if (!data.insuredId || !data.scheduleId || !data.countryISO) {
      throw new Error("Missing parameters");
    }

    return {
      insuredId: data.insuredId,
      scheduleId: data.scheduleId,
      countryISO: data.countryISO,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
  }
}
