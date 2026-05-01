import { QRCodeSVG } from "qrcode.react";

export function BookingQR({ value, size = 160 }: { value: string; size?: number }) {
  return (
    <div className="inline-flex p-3 rounded-2xl bg-white shadow-card border border-border">
      <QRCodeSVG value={value} size={size} level="M" includeMargin={false} />
    </div>
  );
}
