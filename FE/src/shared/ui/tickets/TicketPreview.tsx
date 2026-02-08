// FE/src/shared/ui/tickets/TicketPreview.tsx
import React, { createContext, useLayoutEffect, useMemo, useRef, useState } from "react";

import BasicTicket from "./designs/BasicTicket";
import ModernTicket from "./designs/ModernTicket";
import MinimalTicket from "./designs/MinimalTicket";
import HoloTicket from "./designs/HoloTicket";
import SimpleTicket from "./designs/SimpleTicket";
import PurpleTicket from "./designs/PurpleTicket";
import PinkTicket from "./designs/PinkTicket";
import RedTicket from "./designs/RedTicket";

export type TicketDesignType =
  | "BASIC"
  | "MODERN"
  | "MINIMAL"
  | "HOLO"
  | "SIMPLE"
  | "PURPLE"
  | "PINK"
  | "RED";

export const TicketQrValueContext = createContext<string>("");

interface TicketPreviewProps {
  designType: TicketDesignType;
  qrValue?: string; // ✅ ticketCode를 내려준다(티켓 내부 QR에 사용)
  data: {
    title: string;
    address: string;
    addressDetail?: string;
    startDate: string;
    endDate: string;
    startTime: string;
    endTime: string;
    posterUrl: string;
  };
}

// ✅ “가로 디자인” 목록
const HORIZONTAL_TYPES: TicketDesignType[] = ["MINIMAL", "HOLO", "SIMPLE", "PURPLE", "PINK", "RED"];

// ✅ 디자인들이 픽셀/비율 기반이라 “원본 캔버스”를 고정해두고 scale로 줄이는 게 안정적
const BASE_VERTICAL = { w: 300, h: 660 };
const BASE_HORIZONTAL = { w: 660, h: 300 };

export default function TicketPreview({ designType, qrValue = "", data }: TicketPreviewProps) {
  const isHorizontal = HORIZONTAL_TYPES.includes(designType);
  const base = isHorizontal ? BASE_HORIZONTAL : BASE_VERTICAL;

  const frameRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return;

    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect) return;

      // rotate(-90)면 (w,h) -> (h,w)
      const rotatedW = isHorizontal ? base.h : base.w;
      const rotatedH = isHorizontal ? base.w : base.h;

      const sx = rect.width / rotatedW;
      const sy = rect.height / rotatedH;

      const next = Math.min(sx, sy) * 0.98;
      setScale(Math.min(1, next));
    });

    ro.observe(el);
    return () => ro.disconnect();
  }, [isHorizontal, base.w, base.h]);

  const renderContent = () => {
    switch (designType) {
      case "MODERN":
        return <ModernTicket data={data} />;
      case "MINIMAL":
        return <MinimalTicket data={data} />;
      case "HOLO":
        return <HoloTicket data={data} />;
      case "SIMPLE":
        return <SimpleTicket data={data} />;
      case "PURPLE":
        return <PurpleTicket data={data} />;
      case "PINK":
        return <PinkTicket data={data} />;
      case "RED":
        return <RedTicket data={data} />;
      case "BASIC":
      default:
        return <BasicTicket data={data} />;
    }
  };

  const frameStyle: React.CSSProperties = useMemo(
    () => ({
      width: "100%",
      maxWidth: 280,
      aspectRatio: `${1} / ${2.2}`,
      position: "relative",
      overflow: "hidden",
      borderRadius: 18,
      background: "transparent",
    }),
    [],
  );

  return (
    <TicketQrValueContext.Provider value={qrValue}>
      <div ref={frameRef} style={frameStyle}>
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: isHorizontal
              ? `translate(-50%, -50%) rotate(-90deg) scale(${scale})`
              : `translate(-50%, -50%) scale(${scale})`,
            transformOrigin: "center",
            willChange: "transform",
          }}
        >
          <div style={{ width: base.w, height: base.h }}>{renderContent()}</div>
        </div>
      </div>
    </TicketQrValueContext.Provider>
  );
}
