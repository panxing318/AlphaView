type SortDir = "asc" | "desc";

interface SortableHeaderProps {
  label: string;
  field: string;
  currentField: string;
  sortDir: SortDir;
  width?: number;
  flex?: number;
  align?: "left" | "center" | "right";
  fontSize?: number;
  onClick: () => void;
}

export default function SortableHeader({
  label,
  field,
  currentField,
  sortDir,
  width,
  flex,
  align = "right",
  fontSize = 9,
  onClick,
}: SortableHeaderProps) {
  const active = currentField === field;
  const jc = align === "right" ? "flex-end" : align === "center" ? "center" : "flex-start";
  const arrowSize = Math.max(fontSize + 1, 10);

  return (
    <button
      onClick={onClick}
      style={{
        width, flex,
        fontSize,
        background: "transparent",
        border: "none",
        cursor: "pointer",
        padding: 0,
        color: active ? "var(--accent-cyan)" : "var(--text-muted)",
        fontWeight: active ? 600 : 500,
        display: "flex",
        alignItems: "center",
        justifyContent: jc,
        gap: 1,
        whiteSpace: "nowrap",
        transition: "color 0.12s",
        textAlign: align,
      }}
      onMouseEnter={(e) => {
        if (!active) (e.currentTarget as HTMLElement).style.color = "var(--text-primary)";
      }}
      onMouseLeave={(e) => {
        if (!active) (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
      }}
    >
      {label}
      {active && (
        <div
          style={{
            width: arrowSize,
            height: arrowSize,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <i
            className={sortDir === "desc" ? "ri-sort-desc" : "ri-sort-asc"}
            style={{ fontSize, color: "var(--accent-cyan)" }}
          />
        </div>
      )}
    </button>
  );
}