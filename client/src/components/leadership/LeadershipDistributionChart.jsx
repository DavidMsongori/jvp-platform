
import { useMemo } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";

import "./LeadershipDistributionChart.css";

const COLORS = [
  "#0F766E",
  "#0EA5E9",
  "#2563EB",
  "#7C3AED",
  "#F59E0B",
  "#10B981",
];

function LeadershipDistributionChart({
  distribution,
  view,
}) {
  const chartData = useMemo(() => {
    const source = distribution?.primary;

    if (!Array.isArray(source)) return [];

    return source.map((item) => ({
      name: item._id || item.name || "Unspecified",
      members: Number(item.count) || 0,
    }));
  }, [distribution]);

  const totalMembers = chartData.reduce(
    (total, item) => total + item.members,
    0
  );

  const groupLabel = view?.groupLabel || "Area";

  const title =
    view?.distributionTitle || `Members by ${groupLabel}`;

  const description =
    view?.distributionDescription ||
    `Distribution of records by ${groupLabel.toLowerCase()}.`;

  return (
    <section className="distribution-card">
      <div className="distribution-header">
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>

        <div className="distribution-summary">
          <div>
            <span>Total Areas</span>
            <strong>{chartData.length}</strong>
          </div>

          <div>
            <span>Total Records</span>
            <strong>{totalMembers.toLocaleString()}</strong>
          </div>
        </div>
      </div>

      <div className="distribution-chart">
        {chartData.length === 0 ? (
          <div className="distribution-empty">
            No distribution data available.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={360}>
            <BarChart
              data={chartData}
              margin={{
                top: 20,
                right: 20,
                left: 0,
                bottom: 10,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                dataKey="name"
                tick={{ fontSize: 12 }}
                interval={0}
              />

              <YAxis allowDecimals={false} />

              <Tooltip
                formatter={(value) => [
                  Number(value).toLocaleString(),
                  "Records",
                ]}
                labelFormatter={(label) =>
                  `${groupLabel}: ${label}`
                }
              />

              <Bar
                dataKey="members"
                name="Records"
                radius={[8, 8, 0, 0]}
              >
                {chartData.map((item, index) => (
                  <Cell
                    key={`${item.name}-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}

export default LeadershipDistributionChart;
