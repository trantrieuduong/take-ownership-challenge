interface Props {
  grade: string;
  showLabel?: boolean;
}

const GRADE_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  A: { bg: "#06D6A0", text: "#073B4C", label: "Như mới" },
  B: { bg: "#FFC145", text: "#073B4C", label: "Trầy nhẹ" },
  C: { bg: "#F78C6B", text: "#073B4C", label: "Trầy rõ" },
  Parts: { bg: "#EF476F", text: "#ffffff", label: "Lấy linh kiện" },
};

export function GradeBadge({ grade, showLabel = false }: Props) {
  const config = GRADE_COLORS[grade] ?? { bg: "#CDD8DB", text: "#073B4C", label: grade };
  return (
    <span
      className="grade-festive"
      style={{
        display: "inline-block",
        background: config.bg,
        color: config.text,
        padding: "2px 8px",
        borderRadius: "4px",
        fontWeight: 600,
        fontSize: "0.8rem",
        fontFamily: "var(--font-mono)",
        whiteSpace: "nowrap",
      }}
    >
      {grade}{showLabel && ` — ${config.label}`}
    </span>
  );
}

export function gradeLabel(grade: string): string {
  return GRADE_COLORS[grade]?.label ?? grade;
}
