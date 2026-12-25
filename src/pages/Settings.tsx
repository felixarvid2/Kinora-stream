import { Fragment, useEffect, useRef, useState } from "react";
import { NavLink, useParams } from "react-router";
import clsx from "clsx";
import { Card, ErrorState, Field, PageHeader, Select, TextInput, Toggle } from "@/components/ui";
import { useSettings } from "@/stores/settings";
import { backend } from "@/services/backend";
import { isAndroid } from "@/lib/device";
import { useLoad } from "@/hooks/useLoad";
import { SHORTCUTS, keyLabel, shortcutLabel } from "@/lib/shortcuts";
import type { AppSettings, LibraryKind } from "@/types/api";
import { msg, t } from "@/i18n";

/** The tabs, in order. `docs/USER_GUIDE.md` has a section for each (tested). */
export const SETTINGS_TABS = [
  { id: "interface", label: msg("Interface") },
  { id: "playback", label: msg("Playback") },
  { id: "subtitles", label: msg("Subtitles") },
  { id: "libraries", label: msg("Libraries") },
  { id: "metadata", label: msg("Metadata") },
  { id: "shortcuts", label: msg("Shortcuts") },
  { id: "data", label: msg("Data & backup") },
  { id: "about", label: msg("About") },
] as const;

export const LIBRARY_KINDS: { value: LibraryKind; label: string }[] = [
  { value: "movies", label: msg("Movies") },
  { value: "tv", label: msg("TV shows") },
  { value: "anime", label: msg("Anime") },
  { value: "music", label: msg("Music") },
  { value: "home_videos", label: msg("Home videos") },
  { value: "other", label: msg("Other videos") },
];

/** Comma separated language codes ⇄ array. */
const toList = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

/** A translated sentence with elements (links, code) in place of its `{name}` placeholders. */
function fill(text: string, parts: Record<string, React.ReactNode>): React.ReactNode[] {
  return text.split(/\{(\w+)\}/g).map((s, i) => (i % 2 ? <Fragment key={i}>{parts[s]}</Fragment> : s));
}

export function SettingsPage() {
  const { tab: requested } = useParams();
  const visibleTabs = SETTINGS_TABS.filter(({ id }) =>
    !["libraries", "metadata", "data"].includes(id) && (id !== "shortcuts" || !isAndroid()));
  const tab = visibleTabs.find(({ id }) => id === requested)?.id ?? "interface";
  const settings = useSettings((s) => s.settings);
  const error = useSettings((s) => s.error);
  // The tabs scroll sideways on a phone: the open one in view.
  const tabs = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = tabs.current;
    const open = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (nav && open) nav.scrollLeft = open.offsetLeft - nav.offsetLeft - (nav.clientWidth - open.offsetWidth) / 2;
  }, [tab]);
  return (
    <>
      <PageHeader title={t("Settings")} />
      <div className="flex gap-10 phone:flex-col phone:gap-4">
        <nav ref={tabs} aria-label={t("Settings sections")} className="flex w-48 shrink-0 flex-col gap-0.5 phone:-mx-4 phone:w-auto phone:flex-row phone:overflow-x-auto phone:px-4 phone:[scrollbar-width:none]">
          {visibleTabs.map((item) => (
            <NavLink
              key={item.id}
              to={`/settings/${item.id}`}
              className={() =>
                clsx(
                  "rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors",
                  tab === item.id ? "bg-surface-2 text-fg" : "text-muted hover:bg-surface-2/60 hover:text-fg",
                )
              }
            >
              {t(item.label)}
            </NavLink>
          ))}
        </nav>
        <div className="max-w-3xl min-w-0 flex-1 phone:w-full animate-fade-up" key={tab}>
          {!settings ? (
            error ? (
              <ErrorState error={error} onRetry={() => useSettings.getState().load()} />
            ) : (
              <p className="text-sm text-muted">{t("Loading…")}</p>
            )
          ) : tab === "interface" ? (
            <InterfaceTab s={settings} />
          ) : tab === "playback" ? (
            <PlaybackTab s={settings} />
          ) : tab === "subtitles" ? (
            <SubtitlesTab s={settings} />
          ) : tab === "shortcuts" ? (
            <ShortcutsTab />
          ) : (
            <AboutTab />
          )}
        </div>
      </div>
    </>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="mb-6 divide-y divide-line py-2">
      <h2 className="pt-2 pb-3 text-sm font-semibold">{title}</h2>
      {children}
    </Card>
  );
}

/** Text input that saves on blur or Enter. */
function LazyInput({ value, onCommit, label, ...rest }: { value: string; onCommit: (v: string) => void; label: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  return (
    <TextInput
      aria-label={label}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => draft !== value && onCommit(draft)}
      onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
      {...rest}
    />
  );
}

function InterfaceTab({ s }: { s: AppSettings }) {
  const update = useSettings((x) => x.update);
  return (
    <Group title={t("Appearance")}>
      <Field label={t("Language")}>
        <Select
          label={t("Language")}
          value={s.interface.language}
          onChange={(v) => update((d) => void (d.interface.language = v))}
          options={[
            { value: "en", label: "English" },
            { value: "sv", label: "Svenska" },
          ]}
        />
      </Field>
      <Field label={t("Theme")}>
        <Select
          label={t("Theme")}
          value={s.interface.theme}
          onChange={(v) => update((d) => void (d.interface.theme = v))}
          options={[
            { value: "dark", label: t("Dark") },
            { value: "light", label: t("Light") },
            { value: "system", label: t("Follow system") },
          ]}
        />
      </Field>
      <Field label={t("Poster size")}>
        <Select
          label={t("Poster size")}
          value={s.interface.poster_size}
          onChange={(v) => update((d) => void (d.interface.poster_size = v))}
          options={[
            { value: "small", label: t("Small") },
            { value: "medium", label: t("Medium") },
            { value: "large", label: t("Large") },
          ]}
        />
      </Field>
      <Toggle
        label={t("Reduce motion")}
        description={t("Turn off transitions and animations.")}
        checked={s.interface.reduce_motion}
        onChange={(v) => update((d) => void (d.interface.reduce_motion = v))}
      />
    </Group>
  );
}

function PlaybackTab({ s }: { s: AppSettings }) {
  const update = useSettings((x) => x.update);
  const p = s.playback;
  return (
    <>
      <Group title={t("Video")}>
        <Field label={t("Hardware decoding")} description={isAndroid() ? t("Uses the decoders of the device, falling back to software when they do not support a file.") : t("Uses D3D11VA on Windows, VA-API/NVDEC on Linux and VideoToolbox on macOS, falling back to software when a file or driver is not supported.")}>
          <Select
            label={t("Hardware decoding")}
            value={p.hardware_decoding}
            onChange={(v) => update((d) => void (d.playback.hardware_decoding = v))}
            options={[
              { value: "auto-safe", label: t("Automatic (recommended)") },
              { value: "auto", label: t("Automatic, all decoders") },
              { value: "no", label: t("Off (software)") },
            ]}
          />
        </Field>
        {/* Android has one place for the film: the app itself. */}
        {!isAndroid() && <Field label={t("Video display")} description={t("Embedded playback inside the main window is experimental: on Windows, and on Linux under X11, where the video shows on the Now playing page. Elsewhere (Wayland, macOS) the player window is used.")}>
          <Select
            label={t("Video display")}
            value={p.video_surface}
            onChange={(v) => update((d) => void (d.playback.video_surface = v))}
            options={[
              { value: "window", label: t("Player window") },
              { value: "embedded", label: t("Embedded (experimental)") },
            ]}
          />
        </Field>}
      </Group>
      <Group title={t("Defaults")}>
        <Field label={t("Volume")} description={t("Starting volume for new players (0–150).")}>
          <LazyInput label={t("Default volume")} type="number" min={0} max={150} className="w-24" value={String(p.default_volume)} onCommit={(v) => update((d) => void (d.playback.default_volume = Math.round(Number(v))))} />
        </Field>
        <Field label={t("Seek step")} description={t("Seconds skipped by the arrow keys.")}>
          <LazyInput label={t("Seek step")} type="number" min={1} max={600} className="w-24" value={String(p.seek_step_seconds)} onCommit={(v) => update((d) => void (d.playback.seek_step_seconds = Number(v)))} />
        </Field>
        <Field label={t("Preferred audio languages")} description={t("ISO codes in order of preference, e.g. sv, en.")}>
          <LazyInput label={t("Preferred audio languages")} className="w-56" value={p.audio_languages.join(", ")} onCommit={(v) => update((d) => void (d.playback.audio_languages = toList(v)))} />
        </Field>
      </Group>
      <Group title={t("Resume and watched state")}>
        <Field label={t("Resume after")} description={t("Offer to resume once at least this share of a file was played (%).")}>
          <LazyInput label={t("Resume threshold")} type="number" min={0} max={50} className="w-24" value={String(p.resume_threshold_percent)} onCommit={(v) => update((d) => void (d.playback.resume_threshold_percent = Number(v)))} />
        </Field>
        <Field label={t("Mark watched at")} description={t("Count a file as watched past this share (%).")}>
          <LazyInput label={t("Watched threshold")} type="number" min={50} max={100} className="w-24" value={String(p.watched_threshold_percent)} onCommit={(v) => update((d) => void (d.playback.watched_threshold_percent = Number(v)))} />
        </Field>
      </Group>
    </>
  );
}

function SubtitlesTab({ s }: { s: AppSettings }) {
  const update = useSettings((x) => x.update);
  const sub = s.subtitles;
  return (
    <>
      <Group title={t("Selection")}>
        <Field label={t("Preferred languages")} description={t("ISO codes in order of preference, e.g. sv, en.")}>
          <LazyInput label={t("Preferred subtitle languages")} className="w-56" value={sub.languages.join(", ")} onCommit={(v) => update((d) => void (d.subtitles.languages = toList(v)))} />
        </Field>
        <Toggle label={t("Select subtitles automatically")} description={t("Pick a track in a preferred language when a file starts. External .srt/.ass files next to a video are always found.")} checked={sub.auto_select} onChange={(v) => update((d) => void (d.subtitles.auto_select = v))} />
      </Group>
      <Group title={t("Style")}>
        <Field label={t("Size")} description={t("Scale relative to the default size.")}>
          <LazyInput label={t("Subtitle scale")} type="number" step={0.1} min={0.3} max={3} className="w-24" value={String(sub.font_scale)} onCommit={(v) => update((d) => void (d.subtitles.font_scale = Number(v)))} />
        </Field>
        <Field label={t("Font")}>
          <LazyInput label={t("Subtitle font")} className="w-56" value={sub.font} onCommit={(v) => update((d) => void (d.subtitles.font = v || "sans-serif"))} />
        </Field>
        <Field label={t("Colours")} description={t("Text and outline.")}>
          <div className="flex gap-2">
            <input type="color" aria-label={t("Subtitle colour")} value={sub.color} onChange={(e) => update((d) => void (d.subtitles.color = e.target.value.toUpperCase()))} className="h-9 w-12 cursor-pointer rounded-lg border border-line bg-surface-2" />
            <input type="color" aria-label={t("Subtitle outline colour")} value={sub.border_color} onChange={(e) => update((d) => void (d.subtitles.border_color = e.target.value.toUpperCase()))} className="h-9 w-12 cursor-pointer rounded-lg border border-line bg-surface-2" />
          </div>
        </Field>
      </Group>
      <p className="text-xs text-muted">{t("Style changes apply to the next file you open.")}</p>
    </>
  );
}

function ShortcutsTab() {
  return (
    <Card>
      <table className="w-full text-sm">
        <tbody>
          {SHORTCUTS.map((s) => (
            <tr key={s.label} className="border-b border-line last:border-0">
              <td className="py-2.5">{shortcutLabel(s)}</td>
              <td className="py-2.5 text-right">
                {s.keys.map((k) => (
                  <kbd key={k} className="ml-1.5 rounded-md border border-line bg-surface-2 px-2 py-0.5 font-mono text-xs">{keyLabel(k)}</kbd>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-xs text-muted">{t("When video plays in the player window, mpv's own keys (space, arrows, f, …) work there too.")}</p>
    </Card>
  );
}

function AboutTab() {
  const { data: info, error, reload } = useLoad(backend.appInfo, []);
  return (
    <Card>
      {error && <ErrorState error={error} onRetry={reload} />}
      <div className="mb-5 flex items-center gap-4">
        <img src="/kinora.svg" alt="" className="size-14" />
        <div>
          <div className="font-display text-2xl font-semibold">Kinora Stream</div>
          <div className="text-sm text-muted">
            {t("Version {version} · {os}/{arch} · schema {schema}", {
              version: info?.version ?? "…",
              os: info?.os ?? "",
              arch: info?.arch ?? "",
              schema: info?.schemaVersion ?? "…",
            })}
          </div>
        </div>
      </div>
      <p className="text-sm leading-relaxed text-muted">
        {t("Open Streams with Chromecast support. Licensed under the GNU GPL v3 or later.")}
      </p>
      <p className="mt-3 flex items-center gap-3 text-xs leading-relaxed text-faint">
        <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer" className="shrink-0">
          <img src="/tmdb-attribution.svg" alt="TMDB" className="h-3" />
        </a>
        <span>{t("This product uses the TMDB API but is not endorsed or certified by TMDB.")}</span>
      </p>
      <p className="mt-2 text-xs leading-relaxed text-faint">
        {fill(t("TV data from {source}, licensed {license}."), {
          source: <a className="underline" href="https://www.tvmaze.com" target="_blank" rel="noreferrer">TVmaze</a>,
          license: <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>,
        })}{" "}
        {fill(t("Music data from {source} (CC0) and the Cover Art Archive."), {
          source: <a className="underline" href="https://musicbrainz.org" target="_blank" rel="noreferrer">MusicBrainz</a>,
        })}{" "}
        {t("Metadata is cached locally and refreshed at most every two weeks.")}
      </p>
    </Card>
  );
}
