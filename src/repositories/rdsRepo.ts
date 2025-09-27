import mysql from "mysql2/promise";

export async function insertAppointment(item: any) {
  const conn = await mysql.createConnection({
    host: process.env.RDS_HOST,
    user: process.env.RDS_USER,
    password: process.env.RDS_PASS,
    database: process.env.RDS_DB, // <- cambia según Lambda
  });

  await conn.execute(
    "INSERT INTO appointments (insuredId, scheduleId, countryISO, createdAt) VALUES (?, ?, ?, ?)",
    [item.insuredId, item.scheduleId, item.countryISO, item.createdAt]
  );

  await conn.end();
}
