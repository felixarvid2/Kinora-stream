import clsx from "clsx";
import { Link, useLocation } from "react-router";
import { MAIN } from "./Sidebar";
import { t } from "@/i18n";

export function BottomNav() {
  const { pathname } = useLocation();
  const current = pathname.startsWith("/settings/") ? "/settings" : pathname;
  return (
    <nav aria-label={t("Main")} className="grid shrink-0 grid-cols-3 border-t border-line bg-surface">
      {MAIN.map((i) => (
        <Link
          key={i.to}
          to={i.to}
          aria-current={current === i.to ? "page" : undefined}
          className={clsx("flex h-14 min-w-0 flex-col items-center justify-center gap-1 text-[11px] font-medium", current === i.to ? "text-accent" : "text-muted")}
        >
          <i.icon size={21} aria-hidden />
          <span className="max-w-full truncate px-0.5">{t(i.label)}</span>
        </Link>
      ))}
    </nav>
  );
}
