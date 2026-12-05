export const ALERT_THRESHOLDS = {
  temperatureC: 30,
  relativeHumidityPercent: 70,
} as const;

export type MetricCondition = "within" | "above";

export function getMetricCondition(value: number, threshold: number): MetricCondition {
  return value > threshold ? "above" : "within";
}

export type LocationId = "chamber-a" | "chamber-b" | "outside";

export interface LocationReading {
  id: LocationId;
  name: string;
  temperatureC: number;
  relativeHumidityPercent: number;
  capturedAt: string;
}

export interface HistoryPoint {
  time: string;
  chamberA: number;
  chamberB: number;
  outside: number;
}

export type AlertSeverity = "high" | "watch" | "info";

export interface DashboardAlert {
  id: string;
  location: string;
  message: string;
  timestamp: string;
  severity: AlertSeverity;
}

export interface ConnectionStatus {
  label: string;
  detail: string;
}

export interface DashboardSnapshot {
  locations: LocationReading[];
  history: {
    temperature: HistoryPoint[];
    humidity: HistoryPoint[];
  };
  alerts: DashboardAlert[];
  deviceStatus: ConnectionStatus;
  cloudStatus: ConnectionStatus;
  snapshotLabel: string;
}

export interface DashboardDataProvider {
  loadSnapshot(): Promise<DashboardSnapshot>;
  subscribe(listener: (snapshot: DashboardSnapshot) => void): () => void;
}

const DEMO_TIMES = ["08:00", "12:00", "16:00", "20:00", "00:00", "04:00", "07:20"];

const temperatureHistory: HistoryPoint[] = DEMO_TIMES.map((time, index) => ({
  time,
  chamberA: [26.8, 27.1, 27.6, 28.1, 27.9, 28.2, 28.4][index] ?? 28.4,
  chamberB: [28.8, 29.2, 29.7, 30.4, 31.0, 31.4, 31.7][index] ?? 31.7,
  outside: [22.1, 23.8, 26.4, 25.8, 23.6, 22.8, 24.9][index] ?? 24.9,
}));

const humidityHistory: HistoryPoint[] = DEMO_TIMES.map((time, index) => ({
  time,
  chamberA: [65.4, 66.0, 66.7, 67.1, 67.5, 68.2, 67.8][index] ?? 67.8,
  chamberB: [66.1, 67.2, 68.4, 70.1, 71.4, 72.8, 72.4][index] ?? 72.4,
  outside: [57.2, 55.8, 52.3, 50.7, 53.1, 56.4, 58.2][index] ?? 58.2,
}));

const demoSnapshot: DashboardSnapshot = {
  snapshotLabel: "05 Dec 2026 · 07:20 UTC",
  locations: [
    {
      id: "chamber-a",
      name: "Chamber A",
      temperatureC: 28.4,
      relativeHumidityPercent: 67.8,
      capturedAt: "05 Dec 2026 · 07:20 UTC",
    },
    {
      id: "chamber-b",
      name: "Chamber B",
      temperatureC: 31.7,
      relativeHumidityPercent: 72.4,
      capturedAt: "05 Dec 2026 · 07:20 UTC",
    },
    {
      id: "outside",
      name: "Outside",
      temperatureC: 24.9,
      relativeHumidityPercent: 58.2,
      capturedAt: "05 Dec 2026 · 07:20 UTC",
    },
  ],
  history: {
    temperature: temperatureHistory,
    humidity: humidityHistory,
  },
  alerts: [
    {
      id: "demo-temperature-high",
      location: "Chamber B",
      message: "Temperature is above the 30°C threshold",
      timestamp: "05 Dec 2026 · 07:16 UTC",
      severity: "high",
    },
    {
      id: "demo-humidity-watch",
      location: "Chamber B",
      message: "Humidity is above the 70% RH threshold",
      timestamp: "05 Dec 2026 · 07:12 UTC",
      severity: "watch",
    },
    {
      id: "demo-outside-info",
      location: "Outside",
      message: "Conditions are within the demo range",
      timestamp: "05 Dec 2026 · 06:42 UTC",
      severity: "info",
    },
  ],
  deviceStatus: {
    label: "Simulated device feed",
    detail: "No physical sensors connected",
  },
  cloudStatus: {
    label: "Cloud not connected",
    detail: "Demo mode · no live sync",
  },
};

export const demoDashboardProvider: DashboardDataProvider = {
  loadSnapshot: () => Promise.resolve(demoSnapshot),
  subscribe: (_listener) => () => undefined,
};

export function getInitialDemoSnapshot(): DashboardSnapshot {
  return demoSnapshot;
}