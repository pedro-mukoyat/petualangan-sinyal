import { create } from 'zustand';

// 1. Definisi Struktur Data
export type DeviceType = 'pc' | 'switch' | 'router';

export interface DeviceConfig {
  ipAddress: string;
  subnetMask: string;
  gateway: string;
}

export interface Device {
  id: string;
  type: DeviceType;
  x: number;
  y: number;
  config: DeviceConfig;
  status: 'online' | 'offline';
}

export interface Connection {
  id: string;
  fromId: string;
  toId: string;
  cableType: 'straight' | 'crossover';
  isValid: boolean;
}

export interface ConsoleLog {
  id: string;
  type: 'info' | 'success' | 'error' | 'warning';
  message: string;
  timestamp: string;
}

// Tipe khusus untuk payload saat perangkat pertama kali ditarik (tanpa config & status)
export type NewDevicePayload = Omit<Device, 'config' | 'status'>;

// 2. Definisi Logika Global
interface GameState {
  devices: Device[];
  connections: Connection[];
  logs: ConsoleLog[];
  currentLevel: number;
  activeTool: string;

  // Fungsi Aksi
  setActiveTool: (tool: string) => void;
  addDevice: (devicePayload: NewDevicePayload) => void;
  updateDevicePosition: (id: string, x: number, y: number) => void;
  updateDeviceConfig: (id: string, config: Partial<DeviceConfig>) => void;
  addConnection: (connection: Connection) => void;
  addLog: (type: ConsoleLog['type'], message: string) => void;

  removeDevice: (id: string) => void;
}

// 3. Inisialisasi Zustand Store (Menambahkan 'get' untuk akses antar-fungsi)
export const useGameStore = create<GameState>((set, get) => ({
  devices: [],
  connections: [],
  logs: [
    {
      id: '1',
      type: 'info',
      message:
        '[INFO] JARINGAN KOSONG! - Tarik perangkat dari Toolbox ke lantai kerja untuk memulai.',
      timestamp: new Date().toLocaleTimeString(),
    },
  ],
  currentLevel: 1,
  activeTool: 'pointer',

  setActiveTool: (tool) => set({ activeTool: tool }),

  addDevice: (devicePayload) => {
    set((state) => ({
      devices: [
        ...state.devices,
        {
          ...devicePayload,
          // Automasi injeksi data default oleh mesin state
          config: { ipAddress: '', subnetMask: '', gateway: '' },
          status: 'offline',
        },
      ],
    }));

    // Automasi penulisan log saat perangkat dijatuhkan
    get().addLog(
      'success',
      `[SISTEM] Perangkat ${devicePayload.type.toUpperCase()} berhasil dipasang pada kordinat X:${Math.round(devicePayload.x)} Y:${Math.round(devicePayload.y)}`
    );
  },

  updateDevicePosition: (id, x, y) =>
    set((state) => ({
      devices: state.devices.map((d) => (d.id === id ? { ...d, x, y } : d)),
    })),

  updateDeviceConfig: (id, newConfig) =>
    set((state) => ({
      devices: state.devices.map((d) =>
        d.id === id ? { ...d, config: { ...d.config, ...newConfig } } : d
      ),
    })),

  removeDevice: (id) => {
    const deviceToDelete = get().devices.find((d) => d.id === id);
    if (!deviceToDelete) return;

    // Hapus perangkat dari array
    set((state) => ({
      devices: state.devices.filter((d) => d.id !== id),
    }));

    // Automasi penulisan log penghapusan (menggunakan warna peringatan/warning)
    get().addLog(
      'warning',
      `[SISTEM] Perangkat ${deviceToDelete.type.toUpperCase()} telah dibongkar dan dihapus dari lantai kerja.`
    );
  },

  addConnection: (connection) =>
    set((state) => ({
      connections: [...state.connections, connection],
    })),

  addLog: (type, message) =>
    set((state) => ({
      logs: [
        ...state.logs,
        {
          id: Date.now().toString(),
          type,
          message,
          timestamp: new Date().toLocaleTimeString(),
        },
      ],
    })),
}));
