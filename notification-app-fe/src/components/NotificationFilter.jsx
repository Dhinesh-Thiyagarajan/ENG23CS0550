const TYPES = ["All", "Placement", "Result", "Event"];

export function NotificationFilter({ value, onChange }) {
  return (
    <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
      {TYPES.map((t) => (
        <button
          key={t}
          onClick={() => onChange(t)}
          style={{
            padding: "5px 14px",
            borderRadius: 6,
            border: "1px solid",
            borderColor: value === t ? "#2563eb" : "#d1d5db",
            background: value === t ? "#2563eb" : "white",
            color: value === t ? "white" : "#374151",
            fontWeight: value === t ? 600 : 400,
            cursor: "pointer",
            fontSize: 13,
          }}
        >
          {t}
        </button>
      ))}
    </div>
  );
}
