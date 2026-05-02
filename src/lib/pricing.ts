export type PricingConfig = {
  peakMultiplier: number;     // e.g. 1.5x during peak hours
  offPeakMultiplier: number;  // e.g. 0.8x during off-peak
  weekendMultiplier: number;  // applied on Sat/Sun
  peakHours: number[];        // hours of day (0-23) considered peak
  offPeakHours: number[];     // hours of day (0-23) considered off-peak
  serviceFee: number;         // flat fee added to total
  studentDiscount: number;    // 0..1 (e.g. 0.1 = 10% off)
};

export const DEFAULT_PRICING: PricingConfig = {
  peakMultiplier: 1.5,
  offPeakMultiplier: 0.8,
  weekendMultiplier: 1.2,
  peakHours: [8, 9, 10, 11, 13, 14, 15, 16, 17],
  offPeakHours: [6, 7, 18, 19, 20],
  serviceFee: 5,
  studentDiscount: 0.1,
};

export type RateBreakdown = {
  base: number;
  multiplier: number;
  multiplierLabel: string;
  discount: number;
  serviceFee: number;
  total: number;
};

export function calcRate(opts: {
  pricePerHour: number;
  duration: number;
  date: string;       // YYYY-MM-DD
  time: string;       // HH:MM
  isStudent?: boolean;
  config?: PricingConfig;
}): RateBreakdown {
  const cfg = opts.config ?? DEFAULT_PRICING;
  const hour = parseInt(opts.time.slice(0, 2), 10);
  const day = new Date(opts.date + "T00:00:00").getDay();
  const isWeekend = day === 0 || day === 6;

  let multiplier = 1;
  let label = "Standard rate";
  if (cfg.peakHours.includes(hour)) {
    multiplier = cfg.peakMultiplier;
    label = `Peak hour ×${cfg.peakMultiplier}`;
  } else if (cfg.offPeakHours.includes(hour)) {
    multiplier = cfg.offPeakMultiplier;
    label = `Off-peak ×${cfg.offPeakMultiplier}`;
  }
  if (isWeekend) {
    multiplier *= cfg.weekendMultiplier;
    label += ` • Weekend ×${cfg.weekendMultiplier}`;
  }

  const base = opts.pricePerHour * opts.duration * multiplier;
  const discount = opts.isStudent ? base * cfg.studentDiscount : 0;
  const total = Math.round(base - discount + cfg.serviceFee);

  return {
    base: Math.round(base),
    multiplier: Math.round(multiplier * 100) / 100,
    multiplierLabel: label,
    discount: Math.round(discount),
    serviceFee: cfg.serviceFee,
    total,
  };
}
