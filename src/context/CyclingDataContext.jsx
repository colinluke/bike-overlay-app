import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { parseCscMeasurement, toHexString } from '../lib/cscParser';

// Global cycling-data state provider: heart rate (BPM), cadence (RPM) and speed (MPH).
// Owns the Web Bluetooth connection lifecycle, the CSC parsing pipeline and the
// "Desk Debugging" mock fallback so the HUD never disappears when a sensor is missing.

const CyclingDataContext = createContext(null);

const HEART_RATE_SERVICE = 'heart_rate';
const HEART_RATE_MEASUREMENT = 'heart_rate_measurement';
const CSC_SERVICE = 'cycling_speed_and_cadence'; // 0x1816
const CSC_MEASUREMENT = 'csc_measurement'; // 0x2A5B
const MOCK_INTERVAL_MS = 1000;

export function CyclingDataProvider({ children }) {
  const [heartRate, setHeartRate] = useState(0);
  const [maxHr, setMaxHr] = useState(190);
  const [cadence, setCadence] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [bluetoothDevice, setBluetoothDevice] = useState(null);
  const [isCscConnected, setIsCscConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [deskDebugging, setDeskDebugging] = useState(false);

  const prevCrankRef = useRef(null);
  const mockIntervalsRef = useRef([]);

  // --- Desk Debugging mock fallback ---
  const stopMockLoops = useCallback(() => {
    mockIntervalsRef.current.forEach((intervalId) => clearInterval(intervalId));
    mockIntervalsRef.current = [];
  }, []);

  const startMockLoops = useCallback(() => {
    stopMockLoops();
    mockIntervalsRef.current.push(
      setInterval(() => {
        setHeartRate(Math.round(80 + Math.random() * 60));
        setCadence(Math.round(80 + Math.random() * 60));
        setSpeed(Math.round((8 + Math.random() * 18) * 10) / 10);
      }, MOCK_INTERVAL_MS)
    );
  }, [stopMockLoops]);

  // When the desk debugger is active and no physical sensor is live, run the mock
  // interval streams so layout rendering tests keep producing values instead of '--'.
  useEffect(() => {
    if (deskDebugging && !bluetoothDevice) {
      startMockLoops();
    } else {
      stopMockLoops();
    }
    return stopMockLoops;
  }, [deskDebugging, bluetoothDevice, startMockLoops, stopMockLoops]);

  // --- Connection lifecycle ---
  const resetLiveData = useCallback(() => {
    setHeartRate(0);
    setCadence(0);
    setSpeed(0);
    prevCrankRef.current = null;
    setIsCscConnected(false);
  }, []);

  const handleGattServerDisconnected = useCallback(() => {
    setBluetoothDevice(null);
    resetLiveData();
  }, [resetLiveData]);

  const connectHeartRateMonitor = useCallback(async () => {
    if (isConnecting) return;
    setIsConnecting(true);
    try {
      const device = await navigator.bluetooth.requestDevice({ filters: [{ services: [HEART_RATE_SERVICE] }] });
      setBluetoothDevice(device);
      console.log('[BikeHUD] BLE HRM device acquired:', device.name || device.id);

      const server = await device.gatt.connect();
      const service = await server.getPrimaryService(HEART_RATE_SERVICE);
      const characteristic = await service.getCharacteristic(HEART_RATE_MEASUREMENT);
      await characteristic.startNotifications();
      characteristic.addEventListener('characteristicvaluechanged', (event) => {
        const value = event.target.value;
        const flags = value.getUint8(0);
        const bpm = flags & 0x01 ? value.getUint16(1, true) : value.getUint8(1);
        console.log('[BikeHUD] HR raw hex:', toHexString(new Uint8Array(value.buffer, value.byteOffset, value.byteLength)));
        setHeartRate(bpm);
      });

      device.addEventListener('gattserverdisconnected', handleGattServerDisconnected);
    } catch (error) {
      console.error('[BikeHUD] HRM connection failed:', error);
      setBluetoothDevice(null);
      resetLiveData();
    } finally {
      setIsConnecting(false);
    }
  }, [handleGattServerDisconnected, isConnecting, resetLiveData]);

  const connectCadenceSensor = useCallback(async () => {
    if (isConnecting) return;
    setIsConnecting(true);
    try {
      // BLE Cycling Speed and Cadence service (UUID 0x1816) and csc_measurement characteristic (0x2A5B).
      const device = await navigator.bluetooth.requestDevice({ filters: [{ services: [CSC_SERVICE] }] });
      setBluetoothDevice(device);
      console.log('[BikeHUD] BLE CSC device acquired:', device.name || device.id);

      const server = await device.gatt.connect();
      const service = await server.getPrimaryService(CSC_SERVICE);
      const characteristic = await service.getCharacteristic(CSC_MEASUREMENT);
      await characteristic.startNotifications();
      characteristic.addEventListener('characteristicvaluechanged', (event) => {
        const value = event.target.value;
        const parsed = parseCscMeasurement(value, prevCrankRef.current);
        prevCrankRef.current = parsed.nextCrank;

        // Surface raw parsed hex strings for immediate visual testing at the desk.
        console.log(`[BikeHUD] CSC raw hex: ${parsed.hex}`);
        const { nextCrank, ...metrics } = parsed;
        console.log('[BikeHUD] CSC parsed metrics:', metrics);

        if (parsed.rpm > 0) setCadence(parsed.rpm);
        if (parsed.speed != null) setSpeed(parsed.speed);
      });

      setIsCscConnected(true);
      device.addEventListener('gattserverdisconnected', handleGattServerDisconnected);
    } catch (error) {
      console.error('[BikeHUD] CSC connection failed:', error);
      setBluetoothDevice(null);
      resetLiveData();
    } finally {
      setIsConnecting(false);
    }
  }, [handleGattServerDisconnected, isConnecting, resetLiveData]);

  const value = useMemo(() => ({
    heartRate,
    maxHr,
    cadence,
    speed,
    bluetoothDevice,
    isCscConnected,
    isConnecting,
    deskDebugging,
    setMaxHr,
    setDeskDebugging,
    connectHeartRateMonitor,
    connectCadenceSensor,
  }), [heartRate, maxHr, cadence, speed, bluetoothDevice, isCscConnected, isConnecting, deskDebugging, connectHeartRateMonitor, connectCadenceSensor]);

  return <CyclingDataContext.Provider value={value}>{children}</CyclingDataContext.Provider>;
}

export const useCyclingData = () => {
  const context = useContext(CyclingDataContext);
  if (!context) {
    throw new Error('useCyclingData must be used within a CyclingDataProvider');
  }
  return context;
};
