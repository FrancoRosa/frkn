import xml2js from "xml2js";
import { saveCapacity } from "./db.mjs";

export const xmlParser = (text) => {
  xml2js.parseString(text, (err, result) => {
    if (err) {
      console.error(err);
      return;
    }

    const timestamp = result.TSA_RESPONSE_LIST.$.TIME_STAMP_LOCAL;

    // Extract tank names from cmdAppGetConfiguration
    const configResponse = result.TSA_RESPONSE_LIST.TSA_RESPONSE.find(
      (response) => response.$.COMMAND === "cmdAppGetConfiguration",
    );
    const tankNames = configResponse.CONFIGURATION[0].FMS[0].TANKS[0].TANK.map(
      (tank) => tank.$.NAME,
    );

    // Extract max volumes from cmdAppGetFMSTankConfiguration
    const tankConfigResponse = result.TSA_RESPONSE_LIST.TSA_RESPONSE.find(
      (response) => response.$.COMMAND === "cmdAppGetFMSTankConfiguration",
    );
    const maxVolumes = tankConfigResponse.TANK_CONFIGURATION.map((config) => ({
      id: config.$.TANK_ID,
      maxVolume: parseFloat(config.$.MAX_VOLUME),
    }));

    const tankStatuses = result.TSA_RESPONSE_LIST.TSA_RESPONSE.find(
      (response) => response.$.COMMAND === "cmdAppGetFMSTankStatus",
    ).TANK_STATUS.map((tank, id) => ({
      tankId: tank.$.TANK_ID,
      name: tankNames[id],
      capacity: maxVolumes.find((m) => m.id === tank.$.TANK_ID).maxVolume,
      waterLevel: parseFloat(tank.$.WATER_LEVEL),
      productLevel: parseFloat(tank.$.PRODUCT_LEVEL),
      temperature: parseFloat(tank.$.TEMPERATURE),
      grossProductVolume: parseFloat(tank.$.GROSS_PRODUCT_VOLUME),
      netProductVolume: parseFloat(tank.$.NET_PRODUCT_VOLUME),
      waterVolume: parseFloat(tank.$.WATER_VOLUME),
      ullageVolume: parseFloat(tank.$.ULLAGE_VOLUME),
      activeDelivery: tank.$.ACTIVE_DELIVERY === "true",
      activeAlarms: tank.$.ACTIVE_ALARMS === "true",
      activeStaticLeakTest: tank.$.ACTIVE_STATIC_LEAK_TEST === "true",
    }));

    console.log({ timestamp, tankStatuses });
    saveCapacity(tankStatuses).then((res) => console.log(res));
  });
};
