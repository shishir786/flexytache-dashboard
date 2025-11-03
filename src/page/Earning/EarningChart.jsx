import React from "react";
import { useGetMonthlyAdminAnalyticsQuery } from "../../redux/Api/transactionsApi";
import { useTranslation } from "../../i18n";

export default function EarningChart({ year }) {
  const { t } = useTranslation();
  const { data, isLoading } = useGetMonthlyAdminAnalyticsQuery({ year });

  const monthly = Array.isArray(data?.monthlyData) ? data.monthlyData : [];
  const currency = data?.currency || "EUR";
  const currencySymbol =
    currency === "USD" ? "$" : currency === "EUR" ? "€" : currency;

  const maxRevenue = Math.max(
    1,
    ...monthly.map((m) => Number(m?.totalRevenue || 0))
  );

  const formatCompact = (n) =>
    new Intl.NumberFormat(undefined, {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(n || 0);

  // SVG layout
  const W = 1000;
  const H = 420;
  const padding = 40;
  const M = { top: 40, right: padding, bottom: 60, left: padding };
  const PW = W - M.left - M.right;
  const PH = H - M.top - M.bottom;

  const col = monthly.length || 12;

  const x = (i) => M.left + (i * PW) / Math.max(1, col - 1);
  const y = (v) => M.top + PH - (PH * v) / maxRevenue;

  const points = monthly.map((m, i) => [x(i), y(Number(m?.totalRevenue || 0))]);

  const areaPath =
    points.length > 0
      ? `M ${points[0][0]},${PH + M.top}
         L ${points.map(([px, py]) => `${px},${py}`).join(" ")}
         L ${points[points.length - 1][0]},${PH + M.top} Z`
      : "";

  const linePath =
    points.length > 0
      ? `M ${points.map(([px, py]) => `${px},${py}`).join(" L ")}`
      : "";

  const yTicks = Array.from({ length: 6 }, (_, i) =>
    Math.round((i * maxRevenue) / 5)
  );

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <h3 className="text-[#0D2357] text-lg font-semibold mb-3">
        {t("earning.chart.yearlyRevenue", { year })}
      </h3>
      {isLoading ? (
        <div className="w-full h-80 animate-pulse bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 rounded-xl" />
      ) : (
        <div className="w-full overflow-hidden">
          <svg
            width="100%"
            height={H}
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#4f46e5" stopOpacity="0" />
              </linearGradient>
              <filter id="shadow">
                <feDropShadow
                  dx="0"
                  dy="2"
                  stdDeviation="3"
                  floodOpacity="0.2"
                />
              </filter>
            </defs>

            {/* Grid + Y Labels */}
            {yTicks.map((t, i) => (
              <g key={i}>
                <line
                  x1={M.left}
                  x2={W - M.right}
                  y1={y(t)}
                  y2={y(t)}
                  stroke="#e5e7eb"
                  strokeDasharray="5,5"
                />
                <text
                  x={M.left - 36}
                  y={y(t) - 4}
                  textAnchor="start"
                  fontSize="12"
                  fill="#6b7280"
                >
                  {currencySymbol}
                  {formatCompact(t)}
                </text>
              </g>
            ))}

            {/* X-axis line */}
            <line
              x1={M.left}
              x2={W - M.right}
              y1={M.top + PH}
              y2={M.top + PH}
              stroke="#9ca3af"
              strokeWidth="1.5"
            />

            {/* Gradient-filled area */}
            <path d={areaPath} fill="url(#revGradient)" />

            {/* Revenue line */}
            <path
              d={linePath}
              stroke="#4f46e5"
              strokeWidth="3"
              fill="none"
              filter="url(#shadow)"
              strokeLinecap="round"
            />

            {/* Points + labels */}
            {points.map(([px, py], i) => (
              <g key={i}>
                <circle
                  cx={px}
                  cy={py}
                  r="5"
                  fill="#fff"
                  stroke="#4f46e5"
                  strokeWidth="2"
                />
                <text
                  x={px}
                  y={py - 10}
                  textAnchor="middle"
                  fontSize="12"
                  fill="#4f46e5"
                  fontWeight="600"
                >
                  {currencySymbol}
                  {formatCompact(monthly[i]?.totalRevenue)}
                </text>
              </g>
            ))}

            {/* Month labels */}
            {monthly.map((m, i) => (
              <text
                key={i}
                x={x(i)}
                y={M.top + PH + 25}
                textAnchor="middle"
                fontSize="12"
                fill="#374151"
                fontWeight="600"
              >
                {m?.monthName || ""}
              </text>
            ))}
          </svg>
        </div>
      )}
    </div>
  );
}
