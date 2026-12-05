interface Props {
  amount: number;
  className?: string;
}

export function MoneyDisplay({ amount, className }: Props) {
  const formatted = amount.toLocaleString("vi-VN").replace(/\./g, ".") + " ₫";
  return <span className={className} style={{ fontFamily: "var(--font-mono)" }}>{formatted}</span>;
}
