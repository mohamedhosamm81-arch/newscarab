import { useEffect } from "react";

/** Decorative gold background layers + a gold ripple wherever the visitor taps. */
export function Ambience() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onDown = (e: PointerEvent) => {
      const dot = document.createElement("span");
      dot.className = "touch-ripple";
      dot.style.left = `${e.clientX}px`;
      dot.style.top = `${e.clientY}px`;
      dot.setAttribute("aria-hidden", "true");
      document.body.appendChild(dot);
      dot.addEventListener("animationend", () => dot.remove(), { once: true });
    };
    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => window.removeEventListener("pointerdown", onDown);
  }, []);

  return (
    <div aria-hidden="true">
      <div className="gold-halo" />
      <div className="gold-dust" />
    </div>
  );
}
