import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { ReactNode } from "react";

interface SortableCardWrapperProps {
  id: string;
  children: ReactNode;
}

export default function SortableCardWrapper({ id, children }: SortableCardWrapperProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    position: "relative",
    zIndex: isDragging ? 50 : undefined,
    flexShrink: 0,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      {/* Visual feedback wrapper — scale + shadow while dragging */}
      <div
        style={{
          transform: isDragging ? "scale(1.05)" : "scale(1)",
          boxShadow: isDragging ? "0 8px 30px rgba(0,0,0,0.30)" : "none",
          borderRadius: 6,
          transition: transition || "transform 0.18s ease, box-shadow 0.18s ease",
          opacity: isDragging ? 0.92 : 1,
        }}
      >
        {children}
      </div>
      {/* Drag handle overlay */}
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
    </div>
  );
}