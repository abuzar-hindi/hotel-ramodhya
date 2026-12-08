import { connectDatabase, disconnectDatabase } from "../config/db.js";
import { seedDefaultHotelData } from "../services/seed.service.js";

async function main() {
  await connectDatabase();
  const result = await seedDefaultHotelData();
  console.log(
    `Seed complete: rooms=${result.roomsSeeded}, tariffs=${result.tariffsSeeded}, amenities=${result.amenitiesSeeded}, attractions=${result.attractionsSeeded}, settings=${result.settingsSeeded}`
  );
  await disconnectDatabase();
}

main().catch(async (err) => {
  console.error("Seed failed:", err);
  await disconnectDatabase().catch(() => {});
  process.exit(1);
});
