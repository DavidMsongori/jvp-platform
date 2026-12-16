
import React from "react";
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
import "./CountyDistribution.css";

const CountyChart = ({ title, description, data, color }) => {
  const total = data.reduce(
    (sum, item) => sum + (Number(item.count) || 0),
    0
  );

  const chartData = [...data]
    .map((item) => ({
      county: item._id || "Not Specified",
      count: Number(item.count) || 0,
    }))
    .sort((a, b) => b.count - a.count);

  return (
    <div className="county-distribution-card">
      <div className="county-distribution-header">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>

        <span className="county-total">
          {total.toLocaleString()}
        </span>
      </div>

      <div className="county-chart-wrapper">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 25, right: 15, left: 0, bottom: 35 }}
              barCategoryGap="25%"
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e5e7eb"
              />

              <XAxis
                dataKey="county"
                axisLine={false}
                tickLine={false}
                interval={0}
                angle={-25}
                textAnchor="end"
                height={65}
                tick={{ fill: "#64748b", fontSize: 11 }}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
                tick={{ fill: "#64748b", fontSize: 11 }}
              />

              <Tooltip
                cursor={{ fill: "#f1f5f9" }}
                formatter={(value) => [
                  Number(value).toLocaleString(),
                  "Members",
                ]}
                labelStyle={{ color: "#111827", fontWeight: 600 }}
              />

              <Bar
                dataKey="count"
                radius={[6, 6, 0, 0]}
                maxBarSize={55}
                label={{
                  position: "top",
                  fill: "#374151",
                  fontSize: 11,
                  fontWeight: 600,
                  formatter: (value) => Number(value).toLocaleString(),
                }}
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={`bar-${index}`}
                    fill={color}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="county-chart-empty">
            No county data available.
          </div>
        )}
      </div>
    </div>
  );
};

const CountyDistribution = ({
  activatedByCounty = [],
  totalByCounty = [],
}) => {
  return (
    <section className="county-distribution-section">
      <div className="county-distribution-title">
        <h2>County Membership Distribution</h2>
        <p>
          Visual overview of JVP membership across all six coastal counties.
        </p>
      </div>

      <div className="county-distribution-grid">
        <CountyChart
          title="Activated Members by County"
          description="Members with activated accounts."
          data={activatedByCounty}
          color="#032f5e"
        />

        <CountyChart
          title="Total Members by County"
          description="All registered member records."
          data={totalByCounty}
          color="#e2cd17"
        />
      </div>
    </section>
  );
};

export default CountyDistribution;
