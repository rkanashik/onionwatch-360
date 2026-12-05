# OnionWatch 360

Build a polished, responsive public read-only web dashboard for the AGRISAFE 360 onion-storage prototype. The physical sensors are not available yet, so the dashboard must work entirely with clearly labeled demo/mock data.

Before changing anything, inspect the existing repository and project configuration. Preserve existing work and build on the current stack where possible. The GitHub repository is https://github.com/rkanashik/agro-360-web. The Supabase project is named ago-360-web.

Dashboard requirements:
- Show three locations: Chamber A, Chamber B, and Outside.
- Display temperature and relative humidity cards for each location.
- Include visible threshold indicators: 30°C for temperature and 70% RH for humidity. Make readings above thresholds easy to spot.
- Add an alert feed with timestamps and clear severity labels.
- Include historical temperature and humidity charts using demo data.
- Mark readings, charts, alerts, and device/cloud connection status as simulated/demo. Never present mock data as live sensor readings or claim a real device or cloud connection.
- Add an “Enable sound” button. Do not play audio until the user explicitly presses it. Provide a way to mute afterward.
- Make the layout work well on mobile and desktop, with clear contrast and accessible labels.

Architecture:
- Keep demo data generation separate from UI components.
- Define a clean data-provider interface so a future implementation can use Supabase Realtime and ESP32 ingestion.
- Do not add Supabase credentials to client code. Never expose a service-role key. Since this version uses demo data only, do not add unnecessary database tables or schema changes.
- Keep the dashboard read-only.

Use a calm, trustworthy visual style suited to an agricultural monitoring dashboard. Include a short README with setup and run instructions, explain that current readings are simulated, and note what configuration will be needed later to connect Supabase and hardware.

After implementation, summarize the files changed, how to run it, and any remaining setup needed. Only configure or deploy to Vercel if the repository and connected project setup support it. Ask before destructive or irreversible changes.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/9f12af4b-3551-40d9-8292-06f793e50184).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
