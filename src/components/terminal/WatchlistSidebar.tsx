import { useState } from "react";
import type { WatchlistItem } from "@/hooks/useWatchlist";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface WatchlistSidebarProps {
  selectedSymbol: string;
  onSelectSymbol: (code: string) => void;
  items: WatchlistItem[];
  loading: boolean;
  error: string | null;
  onRefetch: () => void;
  onAddItem: (code: string, name: string, category: string, miniData: number[]) => Promise<void>;
  onRemoveItem: (code: string) => Promise<void>;
  onReorderItems: (orderedCodes: string[]) => Promise<void>;
  activeGroup: string;
  onGroupChange: (group: string) => void;
}

const watchlistGroups = [
  { key: "all", label: "自选" },
  { key: "stock", label: "A股" },
  { key: "index", label: "指数" },
  { key: "etf", label: "ETF" },
  { key: "fund", label: "基金" },
  { key: "us-stock", label: "美股" },
  { key: "gold", label: "黄金" },
];

export default function WatchlistSidebar({
  selectedSymbol,
  onSelectSymbol,
  items,
  loading,
  error,
  onRefetch,
  onAddItem,
  onRemoveItem,
  onReorderItems,
  activeGroup,
  onGroupChange,
}: WatchlistSidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [clickedCode, setClickedCode] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [addCode, setAddCode] = useState("");
  const [addName, setAddName] = useState("");
  const [addCategory, setAddCategory] = useState("stock");
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleSelect = (code: string) => {
    setClickedCode(code);
    onSelectSymbol(code);
    setTimeout(() => setClickedCode(null), 250);
  };

  const handleAdd = async () => {
    if (!addCode.trim() || !addName.trim()) {
      setAddError("请填写代码和名称");
      return;
    }
    setAdding(true);
    setAddError(null);
    try {
      await onAddItem(addCode.trim(), addName.trim(), addCategory, []);
      setAddCode("");
      setAddName("");
      setShowAddForm(false);
    } catch (e) {
      setAddError(e instanceof Error ? e.message : "添加失败");
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async (code: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await onRemoveItem(code);
    } catch {
      // silent
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = filtered.findIndex((i) => i.code === active.id);
    const newIndex = filtered.findIndex((i) => i.code === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(filtered, oldIndex, newIndex);
    await onReorderItems(reordered.map((i) => i.code));
  };

  const filtered =
    activeGroup === "all"
      ? items
      : items.filter((i) => i.category === activeGroup);

  return (
    <div
      style={{
        width: collapsed ? 36 : 232,
        minWidth: collapsed ? 36 : 232,
        background: "var(--panel-bg)",
        borderRight: "1px solid var(--border)",
        display: "flex",
        flexDirection: "column",
        transition: "width 0.15s",
        flexShrink: 0,
      }}
    >
      {/* Collapse toggle */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed ? "center" : "space-between",
          padding: "4px 8px",
          borderBottom: "1px solid var(--border-subtle)",
          height: 28,
        }}
      >
        {!collapsed && (
          <span
            style={{
              fontSize: 10,
              fontWeight: 600,
              color: "var(--text-muted)",
              textTransform: "uppercase",
              letterSpacing: 0.5,
            }}
          >
            自选列表
          </span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          style={{
            width: 16,
            height: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "none",
            border: "none",
            color: "var(--text-muted)",
            cursor: "pointer",
            padding: 0,
            transition: "color 0.12s",
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"; }}
        >
          {collapsed ? (
            <i className="ri-arrow-right-line" style={{ fontSize: 12 }}></i>
          ) : (
            <i className="ri-arrow-left-line" style={{ fontSize: 12 }}></i>
          )}
        </button>
      </div>

      {!collapsed && (
        <>
          {/* Group tabs */}
          <div
            style={{
              display: "flex",
              padding: "3px 6px",
              gap: 1,
              borderBottom: "1px solid var(--border-subtle)",
              flexWrap: "wrap",
            }}
          >
            {watchlistGroups.map((g) => (
              <button
                key={g.key}
                onClick={() => onGroupChange(g.key)}
                className="timeframe-btn"
                style={{
                  fontSize: 10,
                  padding: "2px 6px",
                  background: activeGroup === g.key ? "var(--surface-hover)" : "transparent",
                  color: activeGroup === g.key ? "var(--text-primary)" : "var(--text-muted)",
                }}
              >
                {g.label}
              </button>
            ))}
          </div>

          {/* Column header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "2px 8px",
              gap: 4,
              borderBottom: "1px solid var(--border-subtle)",
              fontSize: 9,
              color: "var(--text-muted)",
            }}
          >
            <span style={{ width: 10, flexShrink: 0 }}></span>
            <span style={{ minWidth: 42, fontWeight: 500 }}>代码</span>
            <span style={{ minWidth: 0, flex: 1 }}>名称</span>
            <span style={{ width: 46, textAlign: "right" }}>最新</span>
            <span style={{ width: 36, textAlign: "right" }}>涨跌</span>
            <span style={{ width: 14 }}></span>
          </div>

          {/* Loading / Error / Empty states */}
          <div style={{ flex: 1, overflow: "auto" }}>
            {loading && (
              <div style={{ padding: "16px 8px", textAlign: "center" }}>
                <span style={{ fontSize: 10, color: "var(--text-muted)" }}>加载中...</span>
              </div>
            )}
            {!loading && error && (
              <div style={{ padding: "12px 8px", textAlign: "center" }}>
                <span style={{ fontSize: 10, color: "var(--down-color)" }}>{error}</span>
                <button
                  onClick={onRefetch}
                  style={{
                    display: "block",
                    margin: "6px auto 0",
                    padding: "2px 10px",
                    fontSize: 9,
                    border: "1px solid var(--border)",
                    borderRadius: 2,
                    background: "var(--card-bg)",
                    color: "var(--text-secondary)",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  重试
                </button>
              </div>
            )}
            {!loading && !error && filtered.length === 0 && (
              <div style={{ padding: "20px 8px", textAlign: "center" }}>
                <span style={{ fontSize: 10, color: "var(--text-muted)" }}>该分类暂无自选</span>
              </div>
            )}
            {!loading && !error && (
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={filtered.map((i) => i.code)} strategy={verticalListSortingStrategy}>
                  {filtered.map((item) => (
                    <SortableWatchlistItemRow
                      key={item.code}
                      item={item}
                      isSelected={selectedSymbol === item.code}
                      isClicked={clickedCode === item.code}
                      onClick={() => handleSelect(item.code)}
                      onRemove={(e) => handleRemove(item.code, e)}
                    />
                  ))}
                </SortableContext>
              </DndContext>
            )}
          </div>

          {/* Add button / form */}
          <div style={{ padding: "4px 6px", borderTop: "1px solid var(--border-subtle)" }}>
            {showAddForm ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <div style={{ display: "flex", gap: 3 }}>
                  <input
                    autoFocus
                    value={addCode}
                    onChange={(e) => setAddCode(e.target.value)}
                    placeholder="代码"
                    style={{
                      flex: 1,
                      padding: "3px 5px",
                      fontSize: 10,
                      background: "var(--panel-bg)",
                      border: "1px solid var(--border)",
                      color: "var(--text-primary)",
                      borderRadius: 2,
                      outline: "none",
                      fontFamily: "var(--font-mono)",
                      minWidth: 0,
                    }}
                  />
                  <input
                    value={addName}
                    onChange={(e) => setAddName(e.target.value)}
                    placeholder="名称"
                    style={{
                      flex: 1,
                      padding: "3px 5px",
                      fontSize: 10,
                      background: "var(--panel-bg)",
                      border: "1px solid var(--border)",
                      color: "var(--text-primary)",
                      borderRadius: 2,
                      outline: "none",
                      minWidth: 0,
                    }}
                  />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <select
                    value={addCategory}
                    onChange={(e) => setAddCategory(e.target.value)}
                    style={{
                      flex: 1,
                      padding: "3px 4px",
                      fontSize: 9,
                      background: "var(--panel-bg)",
                      border: "1px solid var(--border)",
                      color: "var(--text-primary)",
                      borderRadius: 2,
                      outline: "none",
                      cursor: "pointer",
                    }}
                  >
                    <option value="stock">A股</option>
                    <option value="index">指数</option>
                    <option value="etf">ETF</option>
                    <option value="fund">基金</option>
                    <option value="us-stock">美股</option>
                    <option value="gold">黄金</option>
                  </select>
                  <button
                    onClick={handleAdd}
                    disabled={adding}
                    style={{
                      padding: "3px 8px",
                      fontSize: 9,
                      borderRadius: 2,
                      border: "none",
                      background: "var(--accent-cyan)",
                      color: "var(--accent-cyan-contrast)",
                      cursor: adding ? "not-allowed" : "pointer",
                      fontWeight: 600,
                      opacity: adding ? 0.6 : 1,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {adding ? "..." : "添加"}
                  </button>
                  <button
                    onClick={() => { setShowAddForm(false); setAddError(null); }}
                    style={{
                      padding: "3px 5px",
                      fontSize: 9,
                      borderRadius: 2,
                      border: "1px solid var(--border)",
                      background: "transparent",
                      color: "var(--text-muted)",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    取消
                  </button>
                </div>
                {addError && (
                  <span style={{ fontSize: 8, color: "var(--down-color)" }}>{addError}</span>
                )}
              </div>
            ) : (
              <button
                onClick={() => setShowAddForm(true)}
                style={{
                  width: "100%",
                  padding: "4px",
                  fontSize: 10,
                  borderRadius: 3,
                  border: "1px dashed var(--border)",
                  background: "transparent",
                  color: "var(--text-muted)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 3,
                  transition: "all 0.12s",
                  whiteSpace: "nowrap",
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget as HTMLElement;
                  el.style.color = "var(--text-secondary)";
                  el.style.borderColor = "var(--text-muted)";
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget as HTMLElement;
                  el.style.color = "var(--text-muted)";
                  el.style.borderColor = "var(--border)";
                }}
              >
                <div style={{ width: 10, height: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <i className="ri-add-line" style={{ fontSize: 10 }}></i>
                </div>
                添加自选
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function SortableWatchlistItemRow({
  item,
  isSelected,
  isClicked,
  onClick,
  onRemove,
}: {
  item: WatchlistItem;
  isSelected: boolean;
  isClicked: boolean;
  onClick: () => void;
  onRemove: (e: React.MouseEvent) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.code });

  const style: React.CSSProperties = {
    transition,
    opacity: isDragging ? 0.9 : 1,
    position: "relative",
    zIndex: isDragging ? 999 : 0,
    background: isDragging ? "var(--card-bg)" : (isSelected ? "var(--surface-hover)" : "transparent"),
    borderLeft: isSelected ? "2px solid var(--accent-cyan)" : "2px solid transparent",
    display: "flex",
    alignItems: "center",
    gap: 4,
    cursor: "grab",
    borderBottom: "1px solid transparent",
    height: 32,
    animation: isClicked ? "scale-pulse 0.25s ease-out" : "none",
    transform: isDragging ? `${CSS.Transform.toString(transform)} scale(1.03)` : CSS.Transform.toString(transform),
    boxShadow: isDragging ? "0 6px 25px rgba(0,0,0,0.28)" : "none",
    borderRadius: isDragging ? 4 : 0,
  };

  const isUp = item.changePercent >= 0;
  const color = isUp ? "var(--up-color)" : "var(--down-color)";
  const [hovering, setHovering] = useState(false);
  const decimalPlaces = item.price < 10 ? 3 : 2;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      {/* Drag handle */}
      <span
        style={{
          width: 10,
          height: 14,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          color: "var(--text-muted)",
          opacity: hovering || isDragging ? 1 : 0.3,
          transition: "opacity 0.12s",
          cursor: "grab",
        }}
      >
        <i className="ri-draggable" style={{ fontSize: 10 }}></i>
      </span>

      {/* Code */}
      <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text-primary)", minWidth: 42, flexShrink: 0, fontFamily: "var(--font-mono)" }}>
        {item.code}
      </span>

      {/* Name */}
      <span
        style={{
          fontSize: 10,
          color: "var(--text-muted)",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          flex: 1,
          minWidth: 0,
        }}
      >
        {item.name}
      </span>

      {/* Price */}
      <span style={{ fontSize: 11, color: "var(--text-primary)", fontWeight: 500, width: 46, textAlign: "right", flexShrink: 0, fontFamily: "var(--font-mono)" }}>
        {item.price.toFixed(decimalPlaces)}
      </span>

      {/* Change */}
      <span style={{ fontSize: 10, color, fontWeight: 500, width: 36, textAlign: "right", flexShrink: 0, fontFamily: "var(--font-mono)" }}>
        {isUp ? "+" : ""}{item.changePercent.toFixed(2)}%
      </span>

      {/* Remove button (hover only) */}
      <span style={{ width: 14, height: 14, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        {hovering && (
          <button
            onClick={onRemove}
            onPointerDown={(e) => e.stopPropagation()}
            title="移出自选"
            style={{
              width: 14,
              height: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "none",
              border: "none",
              color: "var(--text-muted)",
              cursor: "pointer",
              padding: 0,
              fontSize: 10,
              transition: "color 0.12s",
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--down-color)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"; }}
          >
            <i className="ri-close-line"></i>
          </button>
        )}
      </span>
    </div>
  );
}