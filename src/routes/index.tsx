
import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/features/dashboard/Dashboard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "OnionWatch 360 | AGRISAFE 360" },
      {
        name: "description",
        content:
          "Smart onion storage monitoring with real-time temperature, humidity, ventilation status and alerts.",
      },
    ],
  }),
  component: Dashboard,
});
