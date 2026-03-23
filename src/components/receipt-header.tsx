"use client";

import dynamic from "next/dynamic";

const NeuralBackground = dynamic(
  () => import("@/components/ui/flow-field-background"),
  { ssr: false }
);

export function ReceiptHeroBackground() {
  return (
    <div className="absolute inset-0">
      <NeuralBackground
        color="#10b981"
        trailOpacity={0.06}
        particleCount={250}
        speed={0.4}
      />
    </div>
  );
}
