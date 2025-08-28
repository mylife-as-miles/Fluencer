declare module "canvas-confetti" {
  interface ConfettiOptions {
    particleCount?: number;
    spread?: number;
    origin?: { x?: number; y?: number };
    colors?: string[];
    ticks?: number;
    gravity?: number;
    decay?: number;
    startVelocity?: number;
    shapes?: string[];
    [key: string]: unknown;
  }
  const confetti: (opts?: ConfettiOptions) => void;
  export default confetti;
}

declare module "@number-flow/react" {
  import * as React from "react";
  interface NumberFlowProps extends React.HTMLAttributes<HTMLElement> {
    value: number;
    format?: Intl.NumberFormatOptions;
    formatter?: (value: number) => string;
    transformTiming?: { duration?: number; easing?: string };
    willChange?: boolean;
  }
  const NumberFlow: React.FC<NumberFlowProps>;
  export default NumberFlow;
}
