'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

export type SensorKind = 'hrm' | 'speed' | 'cadence'
export type SensorStatus = 'idle' | 'connecting' | 'connected'

export type SensorSlot = {
  status: SensorStatus
  deviceName: string | null
  battery: number | null
  value: number | null
  message: string | null
}

type BleCharacteristic = EventTarget & {
  value?: DataView
  startNotifications(): Promise<BleCharacteristic>
  stopNotifications(): Promise<BleCharacteristic>
  readValue(): Promise<DataView>
}
type BleService = { getCharacteristic(characteristic: string): Promise<BleCharacteristic> }
type BleServer = {
  connect(): Promise<BleServer>
  disconnect(): void
  getPrimaryService(service: string): Promise<BleService>
}
type BleDevice = EventTarget & { id: string; name?: string; gatt?: BleServer }
type BleNavigator = {
  bluetooth?: {
    requestDevice(options: {
      filters: { services: string[] }[]
      optionalServices?: string[]
    }): Promise<BleDevice>
  }
}

const SENSOR_CONFIG: Record<SensorKind, { service: string; characteristic: string }> = {
  hrm: { service: 'heart_rate', characteristic: 'heart_rate_measurement' },
  speed: { service: 'cycling_speed_and_cadence', characteristic: 'csc_measurement' },
  cadence: { service: 'cycling_speed_and_cadence', characteristic: 'csc_measurement' },
}

export const DEFAULT_WHEEL_MM = 2105
const MPS_TO_MPH = 2.236936
const STALE_AFTER_MS = 3000

const KINDS: SensorKind[] = ['hrm', 'speed', 'cadence']

const emptySlot = (): SensorSlot => ({
  status: 'idle',
  deviceName: null,
  battery: null,
  value: null,
  message: null,
})

type Revolutions = { revs: number; time: number }

type Runtime = {
  device: BleDevice | null
  characteristic: BleCharacteristic | null
  onValue: ((event: Event) => void) | null
  onDisconnected: (() => void) | null
  prev: Revolutions | null
  missingCount: number
  lastMotion: number
}

const emptyRuntime = (): Runtime => ({
  device: null,
  characteristic: null,
  onValue: null,
  onDisconnected: null,
  prev: null,
  missingCount: 0,
  lastMotion: 0,
})

function parseHeartRate(view: DataView) {
  const flags = view.getUint8(0)
  return flags & 0x01 ? view.getUint16(1, true) : view.getUint8(1)
}

function parseCsc(view: DataView) {
  const flags = view.getUint8(0)
  let offset = 1
  let wheel: Revolutions | null = null
  let crank: Revolutions | null = null
  if (flags & 0x01) {
    wheel = { revs: view.getUint32(offset, true), time: view.getUint16(offset + 4, true) }
    offset += 6
  }
  if (flags & 0x02) {
    crank = { revs: view.getUint16(offset, true), time: view.getUint16(offset + 2, true) }
  }
  return { wheel, crank }
}

function describeError(error: unknown): string | null {
  const err = error as { name?: string; message?: string }
  if (err?.name === 'NotFoundError') {
    return /cancel/i.test(err.message ?? '') ? null : 'No matching devices were found nearby.'
  }
  if (err?.name === 'SecurityError' || err?.name === 'NotAllowedError') {
    return 'Bluetooth is blocked in this view. If the app is embedded in a preview, open it in its own browser tab.'
  }
  if (err?.name === 'NetworkError') {
    return 'Could not connect to the device. Make sure it is awake and not paired to another app.'
  }
  return err?.message ?? 'Something went wrong while connecting.'
}

type SensorsContextValue = {
  supported: boolean | null
  slots: Record<SensorKind, SensorSlot>
  connect: (kind: SensorKind) => Promise<void>
  reconnect: (kind: SensorKind) => Promise<void>
  disconnect: (kind: SensorKind) => void
  wheelMm: number
  setWheelMm: (mm: number) => void
}

const SensorsContext = createContext<SensorsContextValue | null>(null)

export function SensorsProvider({ children }: { children: ReactNode }) {
  const [supported, setSupported] = useState<boolean | null>(null)
  const [slots, setSlots] = useState<Record<SensorKind, SensorSlot>>({
    hrm: emptySlot(),
    speed: emptySlot(),
    cadence: emptySlot(),
  })
  const [wheelMm, setWheelMm] = useState(DEFAULT_WHEEL_MM)

  const slotsRef = useRef(slots)
  const wheelRef = useRef(wheelMm)
  const runtimes = useRef<Record<SensorKind, Runtime>>({
    hrm: emptyRuntime(),
    speed: emptyRuntime(),
    cadence: emptyRuntime(),
  })

  useEffect(() => {
    slotsRef.current = slots
  }, [slots])

  useEffect(() => {
    wheelRef.current = wheelMm
  }, [wheelMm])

  useEffect(() => {
    setSupported(typeof navigator !== 'undefined' && Boolean((navigator as BleNavigator).bluetooth))
  }, [])

  const patch = useCallback((kind: SensorKind, next: Partial<SensorSlot>) => {
    setSlots((prev) => ({ ...prev, [kind]: { ...prev[kind], ...next } }))
  }, [])

  const release = useCallback((kind: SensorKind) => {
    const rt = runtimes.current[kind]
    if (rt.characteristic && rt.onValue) {
      rt.characteristic.removeEventListener('characteristicvaluechanged', rt.onValue)
      rt.characteristic.stopNotifications().catch(() => {})
    }
    if (rt.device && rt.onDisconnected) {
      rt.device.removeEventListener('gattserverdisconnected', rt.onDisconnected)
    }
    rt.characteristic = null
    rt.onValue = null
    rt.onDisconnected = null
    rt.prev = null
    rt.missingCount = 0
  }, [])

  const handleMeasurement = useCallback(
    (kind: SensorKind, view: DataView) => {
      const rt = runtimes.current[kind]

      if (kind === 'hrm') {
        patch(kind, { value: parseHeartRate(view), message: null })
        return
      }

      const { wheel, crank } = parseCsc(view)
      const sample = kind === 'speed' ? wheel : crank
      if (!sample) {
        rt.missingCount += 1
        if (rt.missingCount >= 3) {
          patch(kind, {
            message:
              kind === 'speed'
                ? 'This sensor is not reporting wheel revolutions. Choose a speed sensor.'
                : 'This sensor is not reporting crank revolutions. Choose a cadence sensor.',
          })
        }
        return
      }

      rt.missingCount = 0
      const prev = rt.prev
      rt.prev = sample
      if (!prev) return

      const deltaRevs = kind === 'speed' ? (sample.revs - prev.revs) >>> 0 : (sample.revs - prev.revs) & 0xffff
      const deltaSeconds = ((sample.time - prev.time) & 0xffff) / 1024
      if (deltaSeconds === 0) return

      rt.lastMotion = Date.now()
      const value =
        kind === 'speed'
          ? ((deltaRevs * wheelRef.current) / 1000 / deltaSeconds) * MPS_TO_MPH
          : (deltaRevs / deltaSeconds) * 60
      patch(kind, { value, message: null })
    },
    [patch],
  )

  const open = useCallback(
    async (kind: SensorKind, reuse: boolean) => {
      const ble = (navigator as BleNavigator).bluetooth
      if (!ble) {
        patch(kind, { message: 'Web Bluetooth is not supported in this browser.' })
        return
      }

      const config = SENSOR_CONFIG[kind]
      const rt = runtimes.current[kind]
      const previousStatus = slotsRef.current[kind].status
      patch(kind, { status: 'connecting', message: null })

      try {
        const device =
          reuse && rt.device
            ? rt.device
            : await ble.requestDevice({
                filters: [{ services: [config.service] }],
                optionalServices: ['battery_service'],
              })

        release(kind)
        if (rt.device && rt.device !== device) rt.device.gatt?.disconnect()
        rt.device = device

        const onDisconnected = () => {
          release(kind)
          patch(kind, {
            status: 'idle',
            value: null,
            battery: null,
            message: 'Sensor disconnected. Reconnect or choose another device.',
          })
        }
        rt.onDisconnected = onDisconnected
        device.addEventListener('gattserverdisconnected', onDisconnected)

        const server = await device.gatt!.connect()
        const service = await server.getPrimaryService(config.service)
        const characteristic = await service.getCharacteristic(config.characteristic)

        const onValue = (event: Event) => {
          const view = (event.target as BleCharacteristic).value
          if (view) handleMeasurement(kind, view)
        }
        rt.onValue = onValue
        rt.characteristic = characteristic
        rt.lastMotion = Date.now()
        characteristic.addEventListener('characteristicvaluechanged', onValue)
        await characteristic.startNotifications()

        let battery: number | null = null
        try {
          const batteryService = await server.getPrimaryService('battery_service')
          const level = await (await batteryService.getCharacteristic('battery_level')).readValue()
          battery = level.getUint8(0)
        } catch {
          battery = null
        }

        patch(kind, {
          status: 'connected',
          deviceName: device.name || 'Unnamed sensor',
          battery,
          value: null,
          message: null,
        })
      } catch (error) {
        const message = describeError(error)
        const stillConnected = previousStatus === 'connected' && rt.characteristic !== null
        patch(kind, { status: stillConnected ? 'connected' : 'idle', message })
      }
    },
    [handleMeasurement, patch, release],
  )

  const connect = useCallback((kind: SensorKind) => open(kind, false), [open])
  const reconnect = useCallback((kind: SensorKind) => open(kind, true), [open])

  const disconnect = useCallback(
    (kind: SensorKind) => {
      const rt = runtimes.current[kind]
      release(kind)
      rt.device?.gatt?.disconnect()
      patch(kind, { status: 'idle', value: null, battery: null, message: null })
    },
    [patch, release],
  )

  useEffect(() => {
    const id = setInterval(() => {
      for (const kind of ['speed', 'cadence'] as const) {
        const slot = slotsRef.current[kind]
        const stale = Date.now() - runtimes.current[kind].lastMotion > STALE_AFTER_MS
        if (slot.status === 'connected' && stale && slot.value !== 0) patch(kind, { value: 0 })
      }
    }, 1000)
    return () => clearInterval(id)
  }, [patch])

  useEffect(() => {
    const current = runtimes.current
    return () => {
      for (const kind of KINDS) {
        release(kind)
        current[kind].device?.gatt?.disconnect()
      }
    }
  }, [release])

  const value = useMemo<SensorsContextValue>(
    () => ({ supported, slots, connect, reconnect, disconnect, wheelMm, setWheelMm }),
    [supported, slots, connect, reconnect, disconnect, wheelMm],
  )

  return <SensorsContext.Provider value={value}>{children}</SensorsContext.Provider>
}

export function useSensors() {
  const ctx = useContext(SensorsContext)
  if (!ctx) throw new Error('useSensors must be used within SensorsProvider')
  return ctx
}

/** Live reading for a sensor, or null when that sensor is not connected. */
export function liveValue(slot: SensorSlot) {
  return slot.status === 'connected' ? (slot.value ?? 0) : null
}
