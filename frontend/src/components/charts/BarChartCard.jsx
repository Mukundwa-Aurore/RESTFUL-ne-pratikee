import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';

const PALETTES = {
  admin: ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd', '#818cf8'],
  customer: ['#14b8a6', '#2dd4bf', '#5eead4', '#0d9488', '#0f766e'],
  inspector: ['#f59e0b', '#fbbf24', '#fcd34d', '#d97706', '#b45309'],
};

const BarChartCard = ({ title, data, palette = 'admin', height = 220 }) => {
  const colors = PALETTES[palette] || PALETTES.admin;
  const chartData = (data || []).filter((d) => d.value > 0);

  if (!chartData.length) {
    return (
      <div className="card p-5">
        <h3 className="text-sm font-bold text-ink dark:text-gray-100 mb-4">{title}</h3>
        <p className="text-sm text-ink-subtle dark:text-gray-400 text-center py-12">No data yet</p>
      </div>
    );
  }

  return (
    <div className="card p-5 chart-card-enter">
      <h3 className="text-sm font-bold text-ink dark:text-gray-100 mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
          <XAxis dataKey="name" tick={{ fontSize: 11 }} className="fill-ink-muted dark:fill-gray-400" />
          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} className="fill-ink-muted dark:fill-gray-400" />
          <Tooltip
            contentStyle={{
              borderRadius: 8,
              border: '1px solid var(--border-color)',
              background: 'var(--tooltip-bg)',
            }}
          />
          <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={48}>
            {chartData.map((_, i) => (
              <Cell key={i} fill={colors[i % colors.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default BarChartCard;
