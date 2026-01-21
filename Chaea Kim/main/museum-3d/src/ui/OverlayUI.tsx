import { useMuseumStore } from "../store/museumStore";
import type { StandId } from "../store/museumStore";

const MENU: { id: StandId; label: string }[] = [
  { id: "youth", label: "Youth 1917–1941" },
  { id: "war", label: "War 1941–1945" },
  { id: "beginning", label: "Beginning 1945–1950" },
  { id: "chairman", label: "Chairman 1950–1959" },
  { id: "firstSecretary", label: "First secretary 1959–1983" },
];

export default function OverlayUI() {
  const selected = useMuseumStore((s) => s.selected);
  const select = useMuseumStore((s) => s.select);
  const menuOpen = useMuseumStore((s) => s.menuOpen);
  const setMenuOpen = useMuseumStore((s) => s.setMenuOpen);
  const introDone = useMuseumStore((s) => s.introDone);
  const setIntroDone = useMuseumStore((s) => s.setIntroDone);

  return (
    <>
      {/* 상단 메뉴 버튼 */}
      <div style={{ position: "fixed", top: 16, left: 16, zIndex: 50 }}>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          style={{
            padding: "10px 12px",
            borderRadius: 12,
            background: "rgba(0,0,0,0.45)",
            color: "white",
            border: "1px solid rgba(255,255,255,0.12)",
            backdropFilter: "blur(8px)",
          }}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </div>

      {/* 메뉴 패널 */}
      {menuOpen && (
        <div
          style={{
            position: "fixed",
            top: 64,
            left: 16,
            width: 320,
            maxHeight: "70vh",
            overflow: "auto",
            zIndex: 50,
            padding: 12,
            borderRadius: 16,
            background: "rgba(0,0,0,0.55)",
            color: "white",
            border: "1px solid rgba(255,255,255,0.12)",
            backdropFilter: "blur(10px)",
          }}
        >
          <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 10 }}>
            Timeline
          </div>

          {MENU.map((m) => (
            <button
              key={m.id}
              onClick={() => {
                // 여기서는 store만 바꾸지만,
                // 실제로는 "카메라를 해당 스탠드로 이동"시키는 이벤트를 발행하면 됩니다.
                // (HallScene에 event bus/zustand action을 추가)
                select(m.id);
              }}
              style={{
                width: "100%",
                textAlign: "left",
                padding: "10px 12px",
                marginBottom: 8,
                borderRadius: 12,
                background: selected === m.id ? "rgba(255,255,255,0.12)" : "transparent",
                color: "white",
                border: "1px solid rgba(255,255,255,0.10)",
              }}
            >
              {m.label}
            </button>
          ))}
        </div>
      )}

      {/* 인트로 오버레이 (참고 사이트의 안내문 느낌) */}
      {!introDone && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            display: "grid",
            placeItems: "center",
            zIndex: 60,
            background: "rgba(0,0,0,0.55)",
            color: "white",
            padding: 24,
          }}
        >
          <div
            style={{
              width: "min(560px, 92vw)",
              borderRadius: 18,
              border: "1px solid rgba(255,255,255,0.12)",
              background: "rgba(10,12,16,0.75)",
              backdropFilter: "blur(10px)",
              padding: 18,
            }}
          >
            <div style={{ fontSize: 18, marginBottom: 10 }}>Hall</div>
            <div style={{ fontSize: 13, opacity: 0.85, lineHeight: 1.6 }}>
              Drag to look around. Walk up to any stand to learn more.
              {/* 참고 사이트도 “드래그로 둘러보기 / 스탠드로 이동” 안내가 핵심입니다. */} 
            </div>
            <button
              onClick={() => setIntroDone(true)}
              style={{
                marginTop: 14,
                padding: "10px 12px",
                borderRadius: 12,
                background: "rgba(255,255,255,0.12)",
                color: "white",
                border: "1px solid rgba(255,255,255,0.14)",
              }}
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* 선택된 스탠드 상세 패널 */}
      {selected && (
        <div
          style={{
            position: "fixed",
            right: 16,
            bottom: 16,
            width: "min(420px, 92vw)",
            zIndex: 55,
            padding: 14,
            borderRadius: 16,
            background: "rgba(0,0,0,0.55)",
            color: "white",
            border: "1px solid rgba(255,255,255,0.12)",
            backdropFilter: "blur(10px)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
            <div style={{ fontSize: 14, opacity: 0.9 }}>Selected</div>
            <button
              onClick={() => select(null)}
              style={{
                padding: "6px 10px",
                borderRadius: 10,
                background: "transparent",
                color: "white",
                border: "1px solid rgba(255,255,255,0.12)",
              }}
            >
              Close
            </button>
          </div>
          <div style={{ marginTop: 8, fontSize: 18 }}>{selected}</div>
          <div style={{ marginTop: 10, fontSize: 13, opacity: 0.85, lineHeight: 1.6 }}>
            여기에 “교육용 콘텐츠(설명/이미지/퀴즈/링크)”를 붙이면 educational 요소가 바로 살아납니다.
          </div>
        </div>
      )}
    </>
  );
}
