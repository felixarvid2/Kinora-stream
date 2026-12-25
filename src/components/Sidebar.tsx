import clsx from "clsx";
import { CirclePlay, Popcorn, Settings, type LucideIcon } from "lucide-react";
import { NavLink } from "react-router";
import { msg, t } from "@/i18n";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

export const MAIN: NavItem[] = [
  { to: "/", label: msg("Streams"), icon: Popcorn },
  { to: "/player", label: msg("Now Playing"), icon: CirclePlay },
  { to: "/settings", label: msg("Settings"), icon: Settings },
];

function Item({ item }: { item: NavItem }) {
  return (
    <NavLink
      to={item.to}
      end={item.to === "/"}
      className={({ isActive }) =>
        clsx(
          "group relative flex h-9 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors duration-150",
          isActive ? "bg-surface-2 text-fg" : "text-muted hover:bg-surface-2/60 hover:text-fg",
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && <span className="accent-gradient absolute top-2 bottom-2 left-0 w-[3px] rounded-full" />}
          <item.icon size={17} strokeWidth={2} className={clsx(isActive && "text-accent")} aria-hidden />
          {t(item.label)}
        </>
      )}
    </NavLink>
  );
}

export function Sidebar() {
  return (
    <nav aria-label={t("Main")} className="flex w-56 shrink-0 flex-col gap-7 overflow-y-auto border-r border-line bg-surface/60 px-3 pt-5 pb-4">
      <div className="flex items-center gap-2.5 px-3">
        <img src="/kinora.svg" alt="" className="size-8" />
        <span className="font-display text-xl font-semibold tracking-tight">Kinora Stream</span>
      </div>
      <div className="flex flex-col gap-1">
        {MAIN.map((item) => <Item key={item.to} item={item} />)}
      </div>
    </nav>
  );
}
