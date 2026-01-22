import { createClient } from "@supabase/supabase-js";
import { url, anon } from "./credentials";
const supabase = createClient(url, anon, { auth: { persistSession: false } });

export const saveCapacity = async (readings, location_id) => {
  console.log("... saving capacity to cloud");
  const payload = readings
    .filter((reading) => !isNaN(reading.tank))
    .map((reading) => ({ ...reading, location_id }));
  console.log(payload);
  updateLatest(payload);
};

// const updateLatest = async (payload) => {
//   const updated_at = new Date();
//   payload.forEach(async (tdata) => {
//     const { location_id, tank } = tdata;
//     const { data, error } = await supabase
//       .from("latest")
//       .upsert({ ...tdata, updated_at }, { ignoreDuplicates: false })
//       .eq("location_id", location_id)
//       .eq("tank", parseInt(tank));
//       if (error) {
//       console.error(error);
//     }
//   });
// };

// const createRecords = async (payload) => {
//   const { data, error } = await supabase.from("records").insert(payload);
//   if (error) {
//     console.log(error);
//   }
// };

// const saveRecord = async (readings, location_id) => {
//   console.log("... saving records to cloud");
//   const payload = readings
//     .filter((reading) => !isNaN(reading.tank))
//     .map((reading) => ({ ...reading, location_id }));
//   updateLatest(payload);
//   createRecords(payload);
// };

// exports.saveRecord = saveRecord;
// exports.saveCapacity = saveCapacity;
