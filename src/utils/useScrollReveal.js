import { useEffect } from "react";

// Watches every element with className="reveal" and adds "is-visible"
// once it scrolls into view, which the CSS in index.css animates.
// Call this once per page (after your JSX has mounted).
export default function useScrollReveal(deps = []) {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
