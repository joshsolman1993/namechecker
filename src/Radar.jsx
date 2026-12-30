import React from "react";
export default function Radar() {
  const angles = Array.from({ length: 120 }, (_, i) => i * 3);
  return (
    <svg className="scope" viewBox="0 0 760 340" aria-hidden="true">
      <defs>
        <pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M28 0H0V28" stroke="#aeeb62" opacity=".14" fill="none" />
        </pattern>
        <radialGradient id="halo">
          <stop stopColor="#a5ef42" stopOpacity=".17" />
          <stop offset="1" stopColor="#91d041" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="fade">
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".62" stopColor="white" />
        </linearGradient>
        <mask id="blend">
          <rect width="760" height="340" fill="url(#fade)" />
        </mask>
        <filter id="light" width="500%" height="500%" x="-200%" y="-200%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      <g mask="url(#blend)">
        <rect width="760" height="340" fill="url(#grid)" />
        <g fill="none" stroke="#bcea85" strokeWidth=".8" opacity=".16">
          {Array.from({ length: 39 }, (_, i) => (
            <path
              key={i}
              d={Array.from({ length: 111 }, (_, k) => {
                let x = k * 8 - 40,
                  y =
                    i * 13 -
                    90 +
                    35 * Math.sin(x / 75 + i / 5) +
                    26 * Math.cos(x / 39 - i / 9) +
                    8 * Math.sin(x / 15 + i / 4);
                return (k ? "L" : "M") + x + " " + Math.round(y);
              }).join(" ")}
            />
          ))}
        </g>
      </g>
      <g transform="translate(561 158)" color="#b9fb60">
        <circle r="228" fill="url(#halo)" />
        <g stroke="currentColor" fill="none">
          {[32, 68, 106, 144, 177].map((r, i) => (
            <circle
              key={r}
              r={r}
              opacity={i === 3 ? 0.55 : 0.29}
              strokeDasharray={i === 4 ? "2 6" : undefined}
            />
          ))}
          {angles.map((a) => (
            <path
              key={a}
              transform={"rotate(" + a + ")"}
              opacity={a % 15 ? 0.35 : 0.8}
              d={"M0 -151v" + (a % 15 ? 3 : 7)}
            />
          ))}
          <path
            d="M-180 0H180M0 -180V180"
            strokeDasharray="4 5"
            opacity=".38"
          />
          <path d="M-103 -103L103 103M-103 103L103 -103" opacity=".19" />
        </g>
        <g className="sweep">
          {Array.from({ length: 72 }, (_, i) => (
            <path
              key={i}
              d="M0 0V-144L3.2 -144Z"
              transform={"rotate(" + (i - 17) + ")"}
              fill="currentColor"
              opacity={(i * i) / 10500}
            />
          ))}
          <path d="M0 0L118 -83" stroke="currentColor" strokeWidth="1.7" />
        </g>
        {[
          [0, 0],
          [83, -58],
          [-51, -34],
          [34, 75],
          [-103, 32],
          [17, -112],
        ].map(([x, y], i) => (
          <g
            key={i}
            transform={"translate(" + x + " " + y + ")"}
            fill="currentColor"
            opacity={i < 3 ? 1 : 0.6}
          >
            <circle r="6" filter="url(#light)" />
            <circle r={i < 2 ? 4 : 2.6} />
            {i < 3 && (
              <circle r="10" stroke="currentColor" opacity=".6" fill="none" />
            )}
          </g>
        ))}
      </g>
    </svg>
  );
}
