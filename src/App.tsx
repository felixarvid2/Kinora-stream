import { createHashRouter, Navigate, RouterProvider } from "react-router";
import { AppLayout } from "@/layouts/AppLayout";
import { PlayerPage } from "@/pages/Player";
import { SettingsPage } from "@/pages/Settings";
import { StreamsPage } from "@/pages/Streams";
import { useSettings } from "@/stores/settings";
import { setLanguage } from "@/i18n";

export const routes = [
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <StreamsPage /> },
      { path: "player", element: <PlayerPage /> },
      { path: "*", element: <Navigate to="/" replace /> },
      { path: "settings", element: <SettingsPage /> },
      { path: "settings/:tab", element: <SettingsPage /> },
    ],
  },
];

// Hash routing: the app is served from a custom protocol with no server-side
// fallback, so path routes would 404 on reload.
const router = createHashRouter(routes);

export function App() {
  // Everything is drawn again in the new language when it changes.
  const lang = useSettings((s) => s.settings?.interface.language ?? "en");
  setLanguage(lang);
  return <RouterProvider key={lang} router={router} />;
}
