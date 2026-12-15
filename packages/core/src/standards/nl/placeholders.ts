/**
 * ⚠ PLACEHOLDER rules of thumb for the Dutch standard.
 * Every number in this file is a stand-in, to be replaced by the product owner's values.
 * Keep all magic numbers of the NL calculation here, so replacing them is a one-file job.
 */
export const NL_PLACEHOLDERS = {
  ventilation: {
    airflowPerPerson: 50, // m³/h per person
    ductVelocity: 6, // m/s in main shafts
    shaftFactor: 1.25, // shaft area / net duct area
    plantAreaPer1000: 4, // m² plant room per 1000 m³/h
    plantAreaFixedPerRoom: 6, // m² access/maintenance overhead per AHU room
    perFloorResidualShaft: 0.3, // m²/floor for sanitary exhaust when AHUs are per floor
    exhaustFanRoomArea: 10, // m² on roof for exhaust fans
  },
  heating: {
    loadPerM2: 45, // W/m²
    deltaT_LT: 10, // K
    deltaT_HT: 20, // K
    plantAreaPerKw: { 'hp-ates': 0.2, 'hp-air': 0.08, district: 0.05, 'gas-boiler': 0.08 }, // m²/kW
    roofAreaPerKwAirHp: 0.15, // m²/kW outdoor units on roof
  },
  cooling: {
    loadPerM2: 60, // W/m²
    plantAreaPerKw: { ates: 0.03, chiller: 0.12, none: 0 }, // m²/kW
  },
  hydronic: {
    shaftBase: 0.3, // m²/floor
    shaftPerMw: 0.6, // m²/floor per MW of heating + cooling
  },
  electrical: {
    basePerM2: 0.06, // kVA/m² lighting, power, ICT
    heatPumpCop: 3.5,
    chillerEer: 3.0,
    ahuKvaPer1000: 0.8, // kVA per 1000 m³/h
    transformerSizes: [250, 400, 630, 800, 1000, 1250, 1600], // kVA
    msbRoomArea: 20, // m²
    transformerRoomArea: 15, // m²
    shaftPerFloorPanel: 0.4, // m²/floor
    shaftPerSectionPanel: 0.6, // m²/floor
    lvMaxKva: 175, // kVA, above this an MV connection is expected
  },
} as const;
