import { createClient } from "@supabase/supabase-js";
import { url, anon } from "./credentials.mjs";
import settings from "./settings.json" with { type: "json" };
const supabase = createClient(url, anon, { auth: { persistSession: false } });

console.log("... fetching products");
const { data: products } = await supabase.from("products").select("id,name");
console.log("products:", products.length);
export const saveCapacity = async (statuses, location_id = settings.id) => {
  console.log("... saving capacity to cloud");
  // {
  //     tankId: '1',
  //     name: 'Regular',
  //     capacity: 81083,
  //     waterLevel: 0.002108691432,
  //     productLevel: 1.452604276899,
  //     temperature: -12.769892799501,
  //     grossProductVolume: 38902.1270206824,
  //     netProductVolume: 40251.198068531616,
  //     waterVolume: 2.472197421026,
  //     ullageVolume: 38124.25078189658,
  //     activeDelivery: false,
  //     activeAlarms: false,
  //     activeStaticLeakTest: false
  //   },
  const payload = statuses.map((s) => {
    return {
      location_id,
      tank: s.tankId,
      product_id: products.find((p) => p.name == s.name.toLowerCase()).id,
      volume: parseInt(s.grossProductVolume),
      tc_volume: parseInt(s.netProductVolume),
      ullage: parseInt(s.ullageVolume),
      height: s.waterLevel,
      water: s.waterVolume,
      temp: s.temperature,
      capacity: parseInt(s.capacity),
    };
  });
  console.log(payload);
  updateLatest(payload);
};

const updateLatest = async (payload) => {
  const updated_at = new Date();
  payload.forEach(async (tdata) => {
    const { location_id, tank } = tdata;
    const { data, error } = await supabase
      .from("latest")
      .upsert({ ...tdata, updated_at }, { ignoreDuplicates: false })
      .eq("location_id", location_id)
      .eq("tank", parseInt(tank));
    if (error) {
      console.error(error);
    }
  });
};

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
