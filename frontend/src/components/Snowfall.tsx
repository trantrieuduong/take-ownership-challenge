import { useMemo } from "react";

const FLAKE_CHARS = ["❄", "❅", "❆", "•"];

/**
 * Lớp tuyết rơi trang trí, phủ toàn trang.
 * Không chặn bấm (pointer-events: none) và tự tắt khi người dùng
 * bật "giảm chuyển động" trên máy.
 */
export function Snowfall() {
  const flakes = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 8 + Math.random() * 10,
        duration: 7 + Math.random() * 9,
        delay: -Math.random() * 16,
        char: FLAKE_CHARS[i % FLAKE_CHARS.length],
        opacity: 0.45 + Math.random() * 0.4,
      })),
    []
  );

  return (
    <div className="snow-overlay" aria-hidden="true">
      {flakes.map((f) => (
        <span
          key={f.id}
          className="snow-flake"
          style={{
            left: `${f.left}%`,
            fontSize: `${f.size}px`,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            opacity: f.opacity,
          }}
        >
          {f.char}
        </span>
      ))}
    </div>
  );
}
