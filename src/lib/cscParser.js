// BLE Cycling Speed and Cadence (CSC) measurement parsing.
// Service UUID: 0x1816 — 'cycling_speed_and_cadence'
// Characteristic UUID: 0x2A5B — 'csc_measurement'

export const CSC_FLAGS = {
  CRANK_DATA_PRESENT: 0x01,
  SENSOR_DATA_PRESENT: 0x02,
};

const CRANK_REVOLUTION_MODULUS = 65536; // uint16 wrap-around point for cumulative counters

export const toHexString = (bytes) =>
  Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join(' ')
    .toUpperCase();

export const parseCscMeasurement = (value, prevCrank) => {
  const bytes = new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  const flags = bytes.length > 0 ? bytes[0] : 0;
  const hex = toHexString(bytes);

  const parsed = {
    flags,
    hex,
    crankData: null,
    speed: null,
    rpm: 0,
    nextCrank: prevCrank,
  };

  if (flags & CSC_FLAGS.CRANK_DATA_PRESENT) {
    const cumulativeRevolutions = value.getUint16(1, true);
    const lastEventTime = value.getUint16(3, true);
    parsed.crankData = { cumulativeRevolutions, lastEventTime };

    if (prevCrank) {
      // Rollover-safe delta math for the 16-bit little-endian cumulative counters.
      let deltaRevolutions = cumulativeRevolutions - prevCrank.cumulativeRevolutions;
      if (deltaRevolutions < 0) deltaRevolutions += CRANK_REVOLUTION_MODULUS;

      let deltaTimeRaw = lastEventTime - prevCrank.lastEventTime;
      if (deltaTimeRaw < 0) deltaTimeRaw += CRANK_REVOLUTION_MODULUS;

      const deltaTimeSeconds = deltaTimeRaw / 1024;
      if (deltaTimeSeconds > 0) {
        const deltaTimeMinutes = deltaTimeSeconds / 60;
        if (deltaTimeMinutes > 0) parsed.rpm = deltaRevolutions / deltaTimeMinutes;
      }
    }

    parsed.nextCrank = { cumulativeRevolutions, lastEventTime };
  }

  if (flags & CSC_FLAGS.SENSOR_DATA_PRESENT) {
    const speedMetersPerSecond = value.getUint16(5, true) / 10;
    parsed.speed = speedMetersPerSecond * 2.23694; // m/s -> mph
  }

  return parsed;
};
