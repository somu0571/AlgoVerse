import { useState } from "react";
const nodes = [
  [438, 49, 8],
  [357, 122, 3],
  [530, 111, 12],
  [296, 192, 1],
  [420, 177, 6],
  [512, 205, 10],
  [616, 174, 15],
];
const edges = [
  [0, 1],
  [0, 2],
  [1, 3],
  [1, 4],
  [2, 5],
  [2, 6],
];
const colors = [
  "#a479ff",
  "#915fff",
  "#6781ff",
  "#389aff",
  "#21c5fb",
  "#43a7ff",
  "#8e6aff",
];
export default function Art() {
  const [sorted, set] = useState(false);
  const [focus, highlight] = useState(-1);
  const bars = [56, 88, 70, 132, 102, 172, 141];
  return (
    <svg
      className="art"
      viewBox="0 0 680 548"
      role="img"
      aria-label="Interactive binary search tree and glowing sorting bars on a glass circuit board"
    >
      <defs>
        <linearGradient id="rim">
          <stop stopColor="#8852ff" />
          <stop offset=".32" stopColor="#ae8afa" />
          <stop offset=".6" stopColor="#516cff" />
          <stop offset="1" stopColor="#57ccff" />
        </linearGradient>
        <linearGradient id="side">
          <stop stopColor="#4e2e99" />
          <stop offset=".03" stopColor="#241453" />
          <stop offset=".45" stopColor="#130f36" />
          <stop offset=".51" stopColor="#4c3994" />
          <stop offset=".55" stopColor="#151744" />
          <stop offset=".96" stopColor="#101c43" />
          <stop offset="1" stopColor="#2854a2" />
        </linearGradient>
        <linearGradient id="glass" x2=".75" y2="1">
          <stop stopColor="#35216b" />
          <stop offset=".45" stopColor="#151039" />
          <stop offset="1" stopColor="#0c2356" />
        </linearGradient>
        <linearGradient id="window" x2="1" y2="1">
          <stop stopColor="#252053" />
          <stop offset="1" stopColor="#0a0c23" />
        </linearGradient>
        <radialGradient id="glow">
          <stop stopColor="#573aff" stopOpacity=".48" />
          <stop offset="1" stopColor="#3230ff" stopOpacity="0" />
        </radialGradient>
        <filter id="blur" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="light" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="2.8" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        {colors.map((color, i) => (
          <g key={i}>
            <linearGradient id={"bar" + i} x2=".24" y2="1">
              <stop stopColor={color} />
              <stop offset="1" stopColor={color} stopOpacity=".15" />
            </linearGradient>
            <radialGradient id={"orb" + i} cx=".32" cy=".16" r=".9">
              <stop stopColor="#fff" />
              <stop offset=".14" stopColor={color} />
              <stop offset=".68" stopColor={i > 3 ? "#124fb3" : "#5011be"} />
              <stop offset=".9" stopColor={i > 3 ? "#092f7f" : "#290f76"} />
              <stop offset="1" stopColor={color} />
            </radialGradient>
          </g>
        ))}
        <pattern id="iso" width="78" height="36" patternUnits="userSpaceOnUse">
          <path
            d="M0 0L78 36M78 0 0 36"
            stroke="#8487ff"
            strokeWidth=".8"
            opacity=".36"
            fill="none"
          />
        </pattern>
        <path
          id="plate"
          d="M55 324Q40 316 55 308L335 179Q350 172 365 179L638 305Q656 314 638 323L365 451Q351 458 335 451Z"
        />
        <g id="layer">
          <path
            d="M47.6 316v18q0 5 8 9l279 127q16 8 31 0l274-128q8-4 8-10v-19L349 400Z"
            stroke="url(#rim)"
            fill="url(#side)"
          />
          <use
            href="#plate"
            fill="url(#glass)"
            stroke="url(#rim)"
            strokeWidth="2"
          />
        </g>
      </defs>
      <ellipse cx="353" cy="327" rx="335" ry="221" fill="url(#glow)" />
      {Array.from({ length: 53 }, (_, i) => (
        <circle
          key={i}
          className="dust"
          style={{ animationDelay: -i * 0.36 + "s" }}
          cx={25 + ((i * 137) % 630)}
          cy={42 + ((i * 179) % 446)}
          r={i % 4 === 0 ? 1.9 : 0.85}
          fill={i % 2 ? "#9862ff" : "#38cfff"}
        />
      ))}
      <g className="board">
        <use href="#layer" y="39" opacity=".65" />
        <use
          href="#plate"
          y="33"
          stroke="url(#rim)"
          fill="none"
          strokeWidth="6"
          filter="url(#blur)"
        />
        <use href="#layer" y="21" />
        <use href="#layer" />
        <use
          href="#plate"
          fill="url(#iso)"
          stroke="url(#rim)"
          strokeWidth="1.4"
        />
        <path
          d="m68 316 282 128 277-130-277-127Z"
          fill="none"
          stroke="url(#rim)"
          opacity=".58"
        />
        <g stroke="#8d68ff" fill="none" opacity=".7">
          <path d="m140 311 100-45 153 70 88-40 61 28m-309 56 44 21 47-21 54 24 177-81" />
          <path
            d="m229 252 116 52 160-71m-90 38 64 29-64 29-55-24"
            stroke="#409bff"
          />
        </g>
        {[
          [140, 311],
          [542, 324],
          [277, 401],
          [556, 323],
          [415, 272],
          [413, 329],
          [126, 340],
        ].map(([x, y], i) => (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx="5"
            ry="2.5"
            fill={i % 2 ? "#8ceaff" : "#d1a5ff"}
            filter="url(#light)"
          />
        ))}
        {Array.from({ length: 3 }, (_, i) => (
          <circle
            key={i}
            cx={96 + i * 10}
            cy={348 + i * 4.6}
            r="2"
            fill="#c6abff"
            filter="url(#light)"
          />
        ))}
      </g>
      <g className="floating">
        <g transform="translate(66 74) skewY(-9)">
          <rect
            width="208"
            height="148"
            x="-4"
            y="5"
            rx="13"
            fill="#211146"
            stroke="#6734ce"
          />
          <rect
            width="208"
            height="148"
            rx="13"
            fill="url(#window)"
            stroke="#9775ff"
            strokeWidth="1.6"
          />
          <path d="M1 30h206" stroke="#504181" />
          {["#ff6f88", "#ffc36f", "#3bdcca"].map((c, i) => (
            <circle key={i} cx={16 + 13 * i} cy="16" r="3.6" fill={c} />
          ))}
          <g fontSize="12.5" fontFamily="Consolas,monospace" fill="#dddafe">
            <text x="16" y="52">
              <tspan fill="#c684ff">def </tspan>
              <tspan fill="#70dfff">dfs</tspan>(node):
            </text>
            <text x="32" y="72">
              <tspan fill="#c684ff">if not </tspan>node:
            </text>
            <text x="48" y="92" fill="#ff98d6">
              return
            </text>
            <text x="32" y="112">
              <tspan fill="#70dfff">dfs</tspan>(node.left)
            </text>
            <text x="32" y="132">
              <tspan fill="#70dfff">dfs</tspan>(node.right)
            </text>
            <path
              className="dust"
              d="M160 121v13"
              stroke="#dbccff"
              strokeWidth="2"
            />
          </g>
        </g>
        {edges.map(([a, b]) => {
          const [x, y] = nodes[a],
            [x2, y2] = nodes[b];
          return (
            <g key={b}>
              <path
                d={`M${x} ${y} ${x2} ${y2}`}
                stroke={b > 4 ? "#47caff" : "#966fff"}
                strokeWidth="3"
                filter="url(#light)"
              />
              <circle className="packet" r="3" fill="white">
                <animateMotion
                  path={`M${x} ${y} ${x2} ${y2}`}
                  dur="3s"
                  begin={-b * 0.63 + "s"}
                  repeatCount="indefinite"
                />
              </circle>
            </g>
          );
        })}
        {nodes.map(([x, y, n], i) => {
          const r = i === 0 ? 33 : i < 3 ? 28 : 23;
          const c = [0, 1, 3, 1, 2, 4, 5][i];
          return (
            <g
              key={i}
              transform={`translate(${x} ${y})`}
              onMouseEnter={() => highlight(i)}
              onMouseLeave={() => highlight(-1)}
            >
              <circle
                r={r + 2}
                fill={colors[c]}
                filter="url(#blur)"
                opacity=".65"
              />
              <circle
                r={r + (focus === i ? 4 : 0)}
                fill={"url(#orb" + c + ")"}
                stroke={c > 2 ? "#a1efff" : "#d5b1ff"}
                strokeWidth="1.5"
              />
              <text
                textAnchor="middle"
                y="7"
                fill="white"
                fontWeight="650"
                fontSize={i === 0 ? 25 : 19}
              >
                {n}
              </text>
            </g>
          );
        })}
      </g>
      <g
        role="button"
        tabIndex={0}
        aria-label="Sort or shuffle the bars"
        aria-pressed={sorted}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            set(!sorted);
          }
        }}
        onClick={() => set(!sorted)}
        style={{ cursor: "pointer" }}
      >
        <title>Click to sort the bars</title>
        {bars.map((_, i) => {
          const x = 154 + i * 38,
            y = 307 + i * 17,
            h = sorted ? [...bars].sort((a, b) => a - b)[i] : bars[i];
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <ellipse
                cx="26"
                rx="35"
                ry="9"
                fill={colors[i]}
                filter="url(#blur)"
              />
              <g className="bar">
                <path
                  d={`M0 0v-${h}l26 11V11Z`}
                  fill={`url(#bar${i})`}
                  stroke={colors[i]}
                />
                <path
                  d={`M26 11v-${h}l24-11V0Z`}
                  fill={colors[i]}
                  fillOpacity=".38"
                  stroke={colors[i]}
                />
                <path d={`M26 11v-${h}`} stroke="white" opacity=".75" />
              </g>
              <g className="bar" style={{ transform: `translateY(-${h}px)` }}>
                <path
                  d="M0 0l24-11L50 0 26 11Z"
                  fill={colors[i]}
                  stroke="white"
                />
                <path d="M0 0l24-11L50 0 26 11Z" fill="white" opacity=".32" />
              </g>
            </g>
          );
        })}
      </g>
      <g transform="translate(517 363) skewY(-20)" className="tile">
        <rect
          x="-5"
          y="5"
          width="91"
          height="78"
          rx="15"
          fill="#152658"
          stroke="#257bd9"
        />
        <rect
          width="91"
          height="78"
          rx="15"
          fill="url(#window)"
          stroke="#589eff"
          strokeWidth="2"
        />
        <path
          d="m31 28-12 11 12 11m29-22 12 11-12 11M50 22l-10 34"
          fill="none"
          stroke="#74dcff"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#light)"
        />
      </g>
      <g transform="translate(36 419) rotate(6)">
        <rect width="124" height="45" rx="12" fill="#191538" stroke="#8264ea" />
        <text
          x="62"
          y="29"
          fontFamily="Consolas,monospace"
          fontSize="19"
          textAnchor="middle"
          fill="#c5a5ff"
        >
          O(log n)
        </text>
      </g>
    </svg>
  );
}
