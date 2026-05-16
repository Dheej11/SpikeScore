import type { TabId } from "../types";

const tabs: { id: TabId; label: string }[] = [
  { id: "live", label: "Live" },
  { id: "upcoming", label: "Upcoming" },
  { id: "favorites", label: "Favorites" },
  { id: "settings", label: "More" },
];

export function TabBar(props: { active: TabId; onChange: (t: TabId) => void }) {
  return (
    <nav className="tabbar" aria-label="Main">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          className={`tabbar__btn ${props.active === t.id ? "tabbar__btn--on" : ""}`}
          onClick={() => props.onChange(t.id)}
        >
          {t.label}
        </button>
      ))}
    </nav>
  );
}
