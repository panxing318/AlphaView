import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface SortableIndexCardProps {
  code: string;
  name: string;
  price: number;
  changePercent: number;
  high: number;
  low: number;
  isSelected: boolean;
  flashClass: string;
  onSelect: () => void;
}

export default function SortableIndexCard({
  code, name, price, changePercent, high, low,
  isSelected, flashClass, onSelect,
}: SortableIndexCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: code });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.85 : 1,
    position: "relative",
    zIndex: isDragging ? 50 : undefined,
    flexShrink: 0,
  };

  const isUp = changePercent >= 0;

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      {/* Drag handle */}
      <div
        {...listeners}
        style={{
          position: "absolute", top: 6, right: 6, width: 20, height: 20,
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "grab", color: "var(--text-muted)", opacity: 0.35,
          zIndex: 2, borderRadius: 3, transition: "all 0.12s",
        }}
        title="拖拽排序"
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.opacity = "1";
          (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.opacity = "0.35";
          (e.currentTarget as HTMLElement).style.background = "transparent";
        }}
      >
        <div style={{ width: 14, height: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <i className="ri-drag-move-2-line" style={{ fontSize: 14 }} />
        </div>
      </div>

      <button
        onClick={onSelect}
        style={{
          width: 172, padding: "10px 14px", borderRadius: 6,
          border: isSelected ? "1.5px solid var(--accent-cyan)" : "1px solid var(--border)",
          background: isSelected ? "var(--surface-hover)" : "var(--card-bg)",
          cursor: "pointer", textAlign: "left" as const, transition: "all 0.15s",
          display: "flex", flexDirection: "column", gap: 4,
          transform: isDragging ? "scale(1.06)" : "scale(1)",
          boxShadow: isDragging ? "0 10px 35px rgba(0,0,0,0.30)" : "none",
        }}
        onMouseEnter={(e) => { if (!isSelected) (e.currentTarget as HTMLElement).style.borderColor = "var(--text-muted)"; }}
        onMouseLeave={(e) => { if (!isSelected) (e.currentTarget as HTMLElement).style.borderColor = "var(--border)"; }}
      >
        <span style={{ fontSize: 10, color: "var(--text-muted)", fontWeight: 500 }}>{name}</span>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
          <span className={`price-val ${flashClass}`} style={{ fontSize: 18, fontWeight: 700, color: "var(--text-primary)", fontFamily: "var(--font-mono)", lineHeight: 1 }}>
            {price.toLocaleString("zh-CN", { minimumFractionDigits: 2 })}
          </span>
          <span style={{ fontSize: 12, fontWeight: 600, color: isUp ? "var(--up-color)" : "var(--down-color)", fontFamily: "var(--font-mono)", whiteSpace: "nowrap" }}>
            {isUp ? "+" : ""}{changePercent.toFixed(2)}%
          </span>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <span style={{ fontSize: 9, color: "var(--text-muted)" }}>高 {high.toFixed(2)}</span>
          <span style={{ fontSize: 9, color: "var(--text-muted)" }}>低 {low.toFixed(2)}</span>
        </div>
      </button>
    </div>
  );
}