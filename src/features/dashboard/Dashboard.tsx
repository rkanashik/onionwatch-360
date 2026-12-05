import { useEffect, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Bell,
  BellOff,
  CheckCircle2,
  CloudOff,
  Droplets,
  Info,
  Leaf,
  MapPin,
  Radio,
  Thermometer,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Button } from "@/components/ui/button";
import {
  ALERT_THRESHOLDS,
  demoDashboardProvider,
  getInitialDemoSnapshot,
  getMetricCondition,
  type AlertSeverity,
  type DashboardAlert,
  type DashboardSnapshot,
  type HistoryPoint,
  type LocationReading,
} from "./dashboard-data";

const LOCATION_SERIES = [
  { key: "chamberA", label: "Chamber A", stroke: "var(--chart-1)", marker: "bg-chart-1" },
  { key: "chamberB", label: "Chamber B", stroke: "var(--chart-2)", marker: "bg-chart-2" },
  { key: "outside", label: "Outside", stroke: "var(--chart-3)", marker: "bg-chart-3" },
] as const;

function playAlertTone(context: AudioContext) {
  if (context.state !== "running") return;

  const oscillator = context.createOscillator();
  const volume = context.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(660, context.currentTime);
  volume.gain.setValueAtTime(0.0001, context.currentTime);
  volume.gain.exponentialRampToValueAtTime(0.08, context.currentTime + 0.02);
  volume.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.24);
  oscillator.connect(volume);
  volume.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + 0.25);
}

function conditionClasses(isAbove: boolean) {
  return isAbove ? "bg-warning-soft text-warning" : "bg-positive-soft text-positive";
}

function MetricReading({
  icon,
  label,
  value,
  unit,
  threshold,
  thresholdLabel,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  unit: string;
  threshold: number;
  thresholdLabel: string;
}) {
  const isAbove = getMetricCondition(value, threshold) === "above";

  return (
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        {icon}
        <span>{label}</span>
      </div>
      <div className="mt-3 flex items-baseline gap-1.5">
        <span className={`text-3xl font-semibold tabular-nums ${isAbove ? "text-warning" : "text-foreground"}`}>
          {value.toFixed(1)}
        </span>
        <span className="text-sm font-medium text-muted-foreground">{unit}</span>
      </div>
      <div className={`mt-3 inline-flex max-w-full items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium ${conditionClasses(isAbove)}`}>
        {isAbove ? <AlertTriangle aria-hidden="true" className="size-3.5 shrink-0" /> : <CheckCircle2 aria-hidden="true" className="size-3.5 shrink-0" />}
        <span className="break-words">{isAbove ? "Above" : "Within"} {thresholdLabel}</span>
      </div>
    </div>
  );
}

function LocationCard({ reading }: { reading: LocationReading }) {
  const hasAlert =
    getMetricCondition(reading.temperatureC, ALERT_THRESHOLDS.temperatureC) === "above" ||
    getMetricCondition(reading.relativeHumidityPercent, ALERT_THRESHOLDS.relativeHumidityPercent) === "above";

  return (
    <article className="rounded-lg border border-border bg-card p-5 shadow-sm" aria-label={`${reading.name} simulated readings`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-secondary text-primary">
            {reading.id === "outside" ? <MapPin aria-hidden="true" className="size-5" /> : <Activity aria-hidden="true" className="size-5" />}
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold text-foreground">{reading.name}</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">Simulated reading</p>
          </div>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${hasAlert ? "bg-warning-soft text-warning" : "bg-positive-soft text-positive"}`}>
          {hasAlert ? "Attention" : "In range"}
        </span>
      </div>

      <div className="mt-6 grid grid-cols-2 divide-x divide-border">
        <div className="pr-4">
          <MetricReading
            icon={<Thermometer aria-hidden="true" className="size-4" />}
            label="Temperature"
            value={reading.temperatureC}
            unit="°C"
            threshold={ALERT_THRESHOLDS.temperatureC}
            thresholdLabel="30°C threshold"
          />
        </div>
        <div className="pl-4">
          <MetricReading
            icon={<Droplets aria-hidden="true" className="size-4" />}
            label="Relative humidity"
            value={reading.relativeHumidityPercent}
            unit="% RH"
            threshold={ALERT_THRESHOLDS.relativeHumidityPercent}
            thresholdLabel="70% RH threshold"
          />
        </div>
      </div>
      <p className="mt-5 border-t border-border pt-3 text-xs text-muted-foreground">Demo timestamp · {reading.capturedAt}</p>
    </article>
  );
}

function ChartTooltip({
  active,
  label,
  payload,
  unit,
}: {
  active?: boolean;
  label?: string;
  payload?: Array<{ name?: string; value?: number | string; color?: string }>;
  unit: string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-md border border-border bg-card px-3 py-2 shadow-lg">
      <p className="mb-1.5 text-xs font-medium text-muted-foreground">{label} · demo</p>
      {payload.map((entry) => (
        <div key={entry.name ?? "reading"} className="flex items-center justify-between gap-5 py-0.5 text-xs">
          <span className="flex items-center gap-2 text-foreground">
            <span className="size-2 rounded-full" style={{ backgroundColor: entry.color ?? "var(--primary)" }} />
            {entry.name}
          </span>
          <span className="font-semibold tabular-nums text-foreground">{entry.value} {unit}</span>
        </div>
      ))}
    </div>
  );
}

function HistoryChart({
  title,
  data,
  threshold,
  isTemperature,
}: {
  title: string;
  data: HistoryPoint[];
  threshold: number;
  isTemperature: boolean;
}) {
  const unit = isTemperature ? "°C" : "% RH";
  const axisUnit = isTemperature ? "°" : "%";
  const minimum = isTemperature ? 18 : 40;
  const maximum = isTemperature ? 36 : 85;

  return (
    <section className="min-w-0 rounded-lg border border-border bg-card p-5 shadow-sm" aria-labelledby={isTemperature ? "temperature-history-title" : "humidity-history-title"}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id={isTemperature ? "temperature-history-title" : "humidity-history-title"} className="text-base font-semibold text-foreground">{title}</h3>
          <p className="mt-1 text-xs text-muted-foreground">Past 24 hours · 4-hour demo samples</p>
        </div>
        <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">SIMULATED</span>
      </div>

      <div className="mt-4 h-[15.5rem] w-full" role="img" aria-label={`${title}, simulated historical readings for Chamber A, Chamber B, and Outside. Threshold ${threshold}${unit}.`}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 14, right: 12, bottom: 0, left: -18 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 4" vertical={false} />
            <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} minTickGap={20} />
            <YAxis
              axisLine={false}
              tickLine={false}
              width={42}
              domain={[minimum, maximum]}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              tickFormatter={(value: number) => `${value}${axisUnit}`}
            />
            <Tooltip content={<ChartTooltip unit={unit} />} />
            <ReferenceLine
              y={threshold}
              stroke="var(--critical)"
              strokeDasharray="5 4"
              label={{ value: `Limit ${threshold}${unit}`, fill: "var(--critical)", fontSize: 10, position: "insideTopRight" }}
            />
            {LOCATION_SERIES.map((series) => (
              <Line
                key={series.key}
                type="monotone"
                dataKey={series.key}
                name={series.label}
                stroke={series.stroke}
                strokeWidth={2.5}
                dot={{ r: 2.5, strokeWidth: 0 }}
                activeDot={{ r: 5, strokeWidth: 0 }}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-4" aria-label="Chart series">
        {LOCATION_SERIES.map((series) => (
          <span key={series.key} className="inline-flex items-center gap-2 text-xs text-muted-foreground">
            <span className={`size-2.5 rounded-full ${series.marker}`} />
            {series.label}
          </span>
        ))}
      </div>
    </section>
  );
}

function severityPresentation(severity: AlertSeverity) {
  if (severity === "high") return { label: "HIGH", classes: "bg-critical-soft text-critical", icon: <AlertTriangle aria-hidden="true" className="size-4" /> };
  if (severity === "watch") return { label: "WATCH", classes: "bg-warning-soft text-warning", icon: <AlertTriangle aria-hidden="true" className="size-4" /> };
  return { label: "INFO", classes: "bg-info-soft text-info", icon: <Info aria-hidden="true" className="size-4" /> };
}

function AlertRow({ alert }: { alert: DashboardAlert }) {
  const presentation = severityPresentation(alert.severity);

  return (
    <li className="flex items-start gap-3 border-b border-border py-4 last:border-b-0 last:pb-0">
      <span className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full ${presentation.classes}`}>
        {presentation.icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded px-1.5 py-0.5 text-[0.65rem] font-bold tracking-wide ${presentation.classes}`}>{presentation.label}</span>
          <span className="text-xs font-medium text-muted-foreground">{alert.location}</span>
        </div>
        <p className="mt-1.5 text-sm font-medium text-foreground">{alert.message}</p>
        <p className="mt-1 text-xs text-muted-foreground">Demo timestamp · {alert.timestamp}</p>
      </div>
    </li>
  );
}

function ConnectionRow({
  icon,
  title,
  status,
  detail,
}: {
  icon: React.ReactNode;
  title: string;
  status: string;
  detail: string;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-border py-4 last:border-b-0 last:pb-0">
      <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md bg-secondary text-primary">{icon}</div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-foreground">{title}</p>
          <span className="rounded-full bg-info-soft px-2 py-0.5 text-[0.65rem] font-semibold text-info">DEMO</span>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">{status}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{detail}</p>
      </div>
    </div>
  );
}

export function Dashboard() {
  const [snapshot, setSnapshot] = useState<DashboardSnapshot>(getInitialDemoSnapshot);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const knownAlertIdsRef = useRef(new Set(snapshot.alerts.map((alert) => alert.id)));

  useEffect(() => {
    let active = true;
    const unsubscribe = demoDashboardProvider.subscribe((nextSnapshot) => {
      if (active) setSnapshot(nextSnapshot);
    });
    void demoDashboardProvider.loadSnapshot().then((nextSnapshot) => {
      if (active) setSnapshot(nextSnapshot);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    const newAlerts = snapshot.alerts.filter((alert) => !knownAlertIdsRef.current.has(alert.id));
    for (const alert of newAlerts) knownAlertIdsRef.current.add(alert.id);

    if (soundEnabled && newAlerts.some((alert) => alert.severity !== "info") && audioContextRef.current) {
      playAlertTone(audioContextRef.current);
    }
  }, [snapshot.alerts, soundEnabled]);

  useEffect(
    () => () => {
      const context = audioContextRef.current;
      if (context && context.state !== "closed") void context.close();
    },
    [],
  );

  const enableSound = () => {
    if (typeof window !== "undefined" && window.AudioContext && !audioContextRef.current) {
      audioContextRef.current = new window.AudioContext();
      void audioContextRef.current.resume();
    }
    setSoundEnabled(true);
  };

  const attentionCount = snapshot.alerts.filter((alert) => alert.severity !== "info").length;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Leaf aria-hidden="true" className="size-6" />
            </div>
            <div className="min-w-0">
              <p className="text-[0.68rem] font-bold tracking-[0.12em] text-primary">AGRISAFE 360</p>
              <p className="truncate text-sm font-medium text-muted-foreground">Onion storage monitoring</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-warning/30 bg-warning-soft px-3 py-1.5 text-xs font-semibold text-warning">
              <span className="size-2 rounded-full bg-warning" />
              Prototype · demo data only
            </span>
            <Button
              type="button"
              variant="outline"
              aria-pressed={soundEnabled}
              onClick={soundEnabled ? () => setSoundEnabled(false) : enableSound}
              className="h-9 rounded-md px-3"
            >
              {soundEnabled ? <BellOff aria-hidden="true" /> : <Bell aria-hidden="true" />}
              {soundEnabled ? "Mute alerts" : "Enable sound"}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 pb-10 sm:px-6 lg:px-8">
        <section className="flex flex-wrap items-end justify-between gap-4 py-8 sm:py-9" aria-labelledby="dashboard-title">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">Storage conditions</p>
            <h1 id="dashboard-title" className="mt-2 text-2xl font-semibold text-foreground sm:text-3xl">Onion storage overview</h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Temperature and humidity across the storage chambers and outside environment.</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="size-2 rounded-full bg-info" />
            Demo snapshot · {snapshot.snapshotLabel}
          </div>
        </section>

        <section aria-label="Simulated location readings">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-foreground">Current conditions</h2>
            <span className="text-xs text-muted-foreground">Readings are simulated</span>
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {snapshot.locations.map((reading) => <LocationCard key={reading.id} reading={reading} />)}
          </div>
        </section>

        <section className="mt-8" aria-labelledby="history-title">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="history-title" className="text-sm font-semibold text-foreground">Historical conditions</h2>
              <p className="mt-1 text-xs text-muted-foreground">Sampled demo trends · threshold lines show the configured limits</p>
            </div>
            <span className="rounded-full bg-info-soft px-2.5 py-1 text-xs font-semibold text-info">SIMULATED HISTORY</span>
          </div>
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <HistoryChart title="Temperature history" data={snapshot.history.temperature} threshold={ALERT_THRESHOLDS.temperatureC} isTemperature />
            <HistoryChart title="Relative humidity history" data={snapshot.history.humidity} threshold={ALERT_THRESHOLDS.relativeHumidityPercent} isTemperature={false} />
          </div>
        </section>

        <section className="mt-8 grid grid-cols-1 gap-4 xl:grid-cols-[1.25fr_0.75fr]">
          <div className="rounded-lg border border-border bg-card p-5 shadow-sm" aria-labelledby="alerts-title">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 id="alerts-title" className="text-base font-semibold text-foreground">Alert feed</h2>
                <p className="mt-1 text-xs text-muted-foreground">Simulated events · not generated by live sensors</p>
              </div>
              <span className="rounded-full bg-warning-soft px-2.5 py-1 text-xs font-semibold text-warning">
                {attentionCount} {attentionCount === 1 ? "alert" : "alerts"}
              </span>
            </div>
            <ul className="mt-2" aria-label="Simulated alerts">
              {snapshot.alerts.map((alert) => <AlertRow key={alert.id} alert={alert} />)}
            </ul>
          </div>

          <div className="rounded-lg border border-border bg-card p-5 shadow-sm" aria-labelledby="connections-title">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 id="connections-title" className="text-base font-semibold text-foreground">Device &amp; cloud status</h2>
                <p className="mt-1 text-xs text-muted-foreground">Connection indicators are simulated</p>
              </div>
              <span className="rounded-full bg-info-soft px-2.5 py-1 text-xs font-semibold text-info">DEMO</span>
            </div>
            <div className="mt-2">
              <ConnectionRow
                icon={<Radio aria-hidden="true" className="size-4" />}
                title="ESP32 sensor feed"
                status={snapshot.deviceStatus.label}
                detail={snapshot.deviceStatus.detail}
              />
              <ConnectionRow
                icon={<CloudOff aria-hidden="true" className="size-4" />}
                title="Cloud sync"
                status={snapshot.cloudStatus.label}
                detail={snapshot.cloudStatus.detail}
              />
            </div>
          </div>
        </section>

        <footer className="mt-8 flex flex-wrap items-start gap-2 border-t border-border py-5 text-xs text-muted-foreground">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-info" />
          <p className="max-w-4xl">Prototype dashboard only. All readings, charts, alerts, and connection status are simulated; no physical sensor or cloud connection is active.</p>
        </footer>
      </main>
    </div>
  );
}