// Jeda hanya untuk animasi masuk. Hover langsung merespons kursor.
export function cardMotion(index: number) {
  return {
    initial: { opacity: 0, y: 22 },
    whileInView: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, delay: (index % 3) * 0.07, ease: "easeOut" as const },
    },
    viewport: { once: true, amount: 0.15 },
    whileHover: { y: -5 },
    transition: { duration: 0.22, ease: "easeOut" as const },
  };
}
