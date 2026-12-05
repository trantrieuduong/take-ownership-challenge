interface Props {
  value: number; // 0-100
  showNumber?: boolean;
}

function batteryColor(v: number): string {
  if (v >= 80) return "#06D6A0";
  if (v >= 50) return "#FFC145";
  return "#EF476F";
}

export function BatteryBar({ value, showNumber = true }: Props) {
  const color = batteryColor(value);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      <div
        style={{
          flex: 1,
          height: "8px",
          background: "#CDD8DB",
          borderRadius: "4px",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${value}%`,
            height: "100%",
            background: color,
            borderRadius: "4px",
          }}
        />
      </div>
      {showNumber && (
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem", minWidth: "36px" }}>
          {value}%
        </span>
      )}
    </div>
  );
}
