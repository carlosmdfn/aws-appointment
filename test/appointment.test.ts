import { AppointmentService } from "../src/services/appointmentService";

describe("AppointmentService", () => {
  it("throws error if params missing", () => {
    const service = new AppointmentService();
    expect(() => service.createAppointment({})).toThrow("Missing parameters");
  });

  it("creates appointment with pending status", () => {
    const service = new AppointmentService();
    const result = service.createAppointment({
      insuredId: "12345",
      scheduleId: 1,
      countryISO: "PE",
    });

    expect(result.status).toBe("pending");
    expect(result.insuredId).toBe("12345");
  });
});
