import "./card-carousel.css";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useMotionValue,
  useSpring,
} from "framer-motion";

const CARDS = [
  {
    id: "planning",
    order: "01",
    title: "Planning",
    sub: "IA, UX planning, strategy",
    detail:
      "기획 단계에서는 사용자 흐름과 정보 구조를 설계하고, 요구사항을 우선순위화합니다. 다음 단계(디자인/개발)가 흔들리지 않도록 스펙을 확정합니다.",
    theme: "purple",
  },
  {
    id: "research",
    order: "02",
    title: "Research",
    sub: "User & market insights",
    detail:
      "사용자/시장 리서치를 통해 문제를 정의하고, 핵심 가설을 세웁니다. 정량/정성 데이터를 함께 보면서 설계 근거를 확보합니다.",
    theme: "mint",
  },
  {
    id: "ux",
    order: "03",
    title: "UX",
    sub: "Flow, wireframe, prototype",
    detail:
      "사용자 동선과 핵심 인터랙션을 와이어프레임/프로토타입으로 빠르게 검증합니다. 실패 비용이 낮은 단계에서 빠르게 정리합니다.",
    theme: "blue",
  },
  {
    id: "ui",
    order: "04",
    title: "UI",
    sub: "Visual system, components",
    detail:
      "컬러/타이포/레이아웃 규칙을 시스템화하고 컴포넌트 규격을 고정합니다. 개발/QA까지 이어지는 일관성이 핵심입니다.",
    theme: "pink",
  },
  {
    id: "motion",
    order: "05",
    title: "Motion",
    sub: "Micro interaction, easing",
    detail:
      "사용자 피드백을 모션으로 전달합니다. 과하지 않게, 하지만 분명하게 ‘상태 변화’를 느끼게 만드는 것이 목표입니다.",
    theme: "sand",
  },
  {
    id: "develop",
    order: "06",
    title: "Develop",
    sub: "Front-end implementation",
    detail:
      "픽셀 단위 구현과 퍼포먼스를 동시에 챙깁니다. 재사용 가능한 구조로 컴포넌트를 분리하고, 접근성까지 고려합니다.",
    theme: "rose",
  },
  {
    id: "release",
    order: "07",
    title: "Release",
    sub: "QA, deploy, monitoring",
    detail:
      "릴리즈 전 QA/크로스브라우저 확인과 성능 점검을 진행하고, 배포 후 모니터링과 회귀 방지를 위한 체크를 둡니다.",
    theme: "lavender",
  },
  {
    id: "iterate",
    order: "08",
    title: "Iterate",
    sub: "Feedback → improve",
    detail:
      "사용자 피드백/지표를 기반으로 반복 개선합니다. ‘한 번 만들고 끝’이 아니라, 가치가 유지되도록 운영합니다.",
    theme: "teal",
  },
];

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

export default function CardCarousel() {
  const cards = useMemo(() => CARDS, []);
  const stageRef = useRef(null);

  // drag position
  const x = useMotionValue(0);
  const xSpring = useSpring(x, { stiffness: 260, damping: 30, mass: 0.6 });

  const [selected, setSelected] = useState(null);

  // layout values
  const gap = 56;
  const cardW = 360;
  const step = cardW + gap;

  // drag bounds (measured)
  const [bounds, setBounds] = useState({ left: -((cards.length - 1) * step), right: 0 });

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const compute = () => {
      const stageW = el.getBoundingClientRect().width;
      const totalW = cards.length * step - gap;
      const minX = Math.min(0, stageW - totalW); // negative or 0
      setBounds({ left: minX, right: 0 });

      // current x out of new bounds 보정
      const cur = x.get();
      if (cur < minX) x.set(minX);
      if (cur > 0) x.set(0);
    };

    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(el);
    return () => ro.disconnect();
  }, [cards.length, gap, step, x]);

  // snap logic (inertia + nearest)
  const snapToNearest = (velocityX = 0) => {
    const cur = x.get();
    const rawIndex = -cur / step;
    const nearest = Math.round(rawIndex);

    // swipe 느낌: 속도가 크면 한 장 더 넘기기
    const fling = velocityX < -600 ? 1 : velocityX > 600 ? -1 : 0;

    const nextIndex = clamp(nearest + fling, 0, cards.length - 1);
    const nextX = -nextIndex * step;
    x.set(clamp(nextX, bounds.left, bounds.right));
  };

  useEffect(() => {
    // 처음 진입 시 가운데쯤 보이게 (원하면 0으로 변경)
    x.set(0);
  }, [x]);

  return (
    <LayoutGroup>
      <div className="cc-page">
        <div className="cc-stage" ref={stageRef}>
          {/* 3D 원근: stage에 perspective */}
          <motion.div
            className="cc-track"
            drag="x"
            dragElastic={0.10}
            dragConstraints={bounds}
            style={{ x: xSpring }}
            onDragEnd={(_, info) => snapToNearest(info.velocity.x)}
          >
            {cards.map((card, i) => (
              <Card
                key={card.id}
                card={card}
                index={i}
                step={step}
                cardW={cardW}
                xSpring={xSpring}
                onOpen={() => setSelected(card)}
              />
            ))}
          </motion.div>

          <AnimatePresence>
            {selected && (
              <motion.div
                className="cc-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelected(null)}
              >
                <motion.div
                  className="cc-modal"
                  layoutId={`card-${selected.id}`} // ✅ shared layout 핵심
                  onClick={(e) => e.stopPropagation()}
                  transition={{ type: "spring", stiffness: 240, damping: 26 }}
                >
                  <button className="cc-close" type="button" onClick={() => setSelected(null)} aria-label="Close">
                    ×
                  </button>

                  <div className="cc-modalHeader">
                    <span className="cc-modalOrder">{selected.order}</span>
                    <h2 className="cc-modalTitle">{selected.title}</h2>
                    <p className="cc-modalSub">{selected.sub}</p>
                  </div>

                  <div className="cc-modalBody">
                    <p className="cc-modalText">{selected.detail}</p>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="cc-footerHint">
          Drag to navigate · Swipe fast to jump · Click + to open
        </div>
      </div>
    </LayoutGroup>
  );
}

function Card({ card, index, step, cardW, xSpring, onOpen }) {
  // 카드 중앙 기준 거리로 3D 효과 계산
  // (track의 x 값 + 카드의 위치) -> 중앙(0)에서 얼마나 떨어졌는지
  const getTransform = () => {
    const trackX = xSpring.get();
    const cardCenterX = trackX + index * step + cardW / 2;
    const dist = cardCenterX; // stage 중앙을 0으로 두는 단순화 (CSS에서 중앙정렬)
    return dist;
  };

  return (
    <motion.div
      className={`cc-card cc-theme--${card.theme}`}
      layoutId={`card-${card.id}`} // ✅ shared layout 연결
      style={{
        width: cardW,
        transformStyle: "preserve-3d",
      }}
      animate={{
        // 자동 미세 움직임
        y: [0, -6, 0, 4, 0],
        rotateZ: [0, -0.6, 0, 0.4, 0],
      }}
      transition={{
        duration: 7 + (index % 3),
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      {/* 3D 느낌을 위해 내부에 한 겹 더 주고 rotateY를 동적으로 반영 */}
      <motion.div
        className="cc-cardInner"
        style={{
          rotateY: 0,
        }}
        // 매 프레임 업데이트(가벼운 계산) — 필요 시 최적화 가능
        onUpdate={(latest) => {
          // noop
        }}
        animate={{
          // hover 시 살짝 앞으로
          z: 0,
        }}
      />

      <div className="cc-cardTop">
        <span className="cc-order">{card.order}</span>
      </div>

      <div className="cc-cardBody">
        <h2 className="cc-title">{card.title}</h2>
        <p className="cc-sub">{card.sub}</p>
      </div>

      <button className="cc-plus" type="button" onClick={onOpen} aria-label={`Open ${card.title}`}>
        +
      </button>

      {/* 3D 원근을 “눈에 보이게” 만드는 overlay layer */}
      <motion.div
        className="cc-tiltLayer"
        style={{
          transform: "translateZ(1px)",
        }}
        animate={{
          // 카드마다 살짝 각도 다르게
          rotateY: index % 2 === 0 ? -10 : 10,
        }}
        transition={{ duration: 0.001 }}
      />
    </motion.div>
  );
}
