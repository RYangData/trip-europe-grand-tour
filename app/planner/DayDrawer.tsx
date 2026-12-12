"use client";
import { useId, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X, ChevronDown, ChevronUp } from "lucide-react";

/** Non-modal: the calendar and map remain interactive alongside this panel. */
export default function DayDrawer({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const id = useId();
  const [collapsed, setCollapsed] = useState(false);
  return createPortal(
    <aside
      id="p-day-panel"
      className={`p-dialog p-day-drawer ${collapsed ? "p-drawer-collapsed" : ""}`}
      aria-labelledby={id}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          close();
        }
      }}
    >
      <header className="p-dialog-heading p-drawer-heading">
        <div>
          <span className="p-kicker">DAY NOTEBOOK</span>
          <h2 id={id} tabIndex={-1}>
            {title}
          </h2>
        </div>
        <div className="p-drawer-controls">
          <button
            type="button"
            aria-label={collapsed ? "Expand day panel" : "Minimise day panel"}
            aria-expanded={!collapsed}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
          <button type="button" onClick={close} aria-label="Close day panel">
            <X size={18} />
          </button>
        </div>
      </header>
      <div className="p-drawer-body" hidden={collapsed}>
        {children}
      </div>
    </aside>,
    document.querySelector(".planning-room")!,
  );
}
