import React, { useMemo } from 'react';

interface ChartProps {
  title: string;
  data: { [key: string]: number };
  type: 'bar' | 'pie' | 'line';
  colors: string[];
}

const Chart: React.FC<ChartProps> = ({ title, data, type, colors }) => {
  const maxValue = useMemo(() => Math.max(...Object.values(data)), [data]);
  const total = useMemo(() => Object.values(data).reduce((sum, val) => sum + val, 0), [data]);

  const renderBarChart = () => {
    return (
      <div className="space-y-4">
        {Object.entries(data).map(([key, value], index) => (
          <div key={key} className="flex items-center space-x-4">
            <div className="w-20 text-sm text-gray-400 truncate">{key}</div>
            <div className="flex-1 bg-gray-700 rounded-full h-6 relative overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-1000 ease-out"
                style={{
                  width: `${(value / maxValue) * 100}%`,
                  backgroundColor: colors[index % colors.length]
                }}
              />
              <div className="absolute inset-0 flex items-center justify-center text-xs font-medium text-white">
                {value}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderPieChart = () => {
    let currentAngle = 0;
    const radius = 80;
    const centerX = 120;
    const centerY = 120;

    return (
      <div className="flex items-center space-x-8">
        <div className="relative">
          <svg width="240" height="240" viewBox="0 0 240 240">
            {Object.entries(data).map(([key, value], index) => {
              const angle = (value / total) * 360;
              const startAngle = currentAngle;
              const endAngle = currentAngle + angle;
              
              const x1 = centerX + radius * Math.cos((startAngle - 90) * Math.PI / 180);
              const y1 = centerY + radius * Math.sin((startAngle - 90) * Math.PI / 180);
              const x2 = centerX + radius * Math.cos((endAngle - 90) * Math.PI / 180);
              const y2 = centerY + radius * Math.sin((endAngle - 90) * Math.PI / 180);
              
              const largeArcFlag = angle > 180 ? 1 : 0;
              
              const pathData = [
                `M ${centerX} ${centerY}`,
                `L ${x1} ${y1}`,
                `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                'Z'
              ].join(' ');
              
              currentAngle += angle;
              
              return (
                <path
                  key={key}
                  d={pathData}
                  fill={colors[index % colors.length]}
                  stroke="#1f2937"
                  strokeWidth="2"
                  className="hover:opacity-80 transition-opacity"
                />
              );
            })}
          </svg>
        </div>
        
        <div className="space-y-2">
          {Object.entries(data).map(([key, value], index) => (
            <div key={key} className="flex items-center space-x-2">
              <div
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: colors[index % colors.length] }}
              />
              <span className="text-sm text-gray-400">{key}</span>
              <span className="text-sm font-medium text-white">({value})</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderLineChart = () => {
    const width = 400;
    const height = 200;
    const padding = 40;
    
    const entries = Object.entries(data);
    const points = entries.map(([key, value], index) => ({
      x: padding + (index * (width - 2 * padding)) / (entries.length - 1),
      y: height - padding - ((value / maxValue) * (height - 2 * padding)),
      key,
      value
    }));

    const pathData = points.map((point, index) => 
      `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
    ).join(' ');

    return (
      <div className="relative">
        <svg width={width} height={height} className="overflow-visible">
          <defs>
            <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" style={{ stopColor: colors[0], stopOpacity: 0.3 }} />
              <stop offset="100%" style={{ stopColor: colors[0], stopOpacity: 0 }} />
            </linearGradient>
          </defs>
          
          {/* Grid lines */}
          {[0, 1, 2, 3, 4].map(i => (
            <line
              key={i}
              x1={padding}
              y1={padding + i * (height - 2 * padding) / 4}
              x2={width - padding}
              y2={padding + i * (height - 2 * padding) / 4}
              stroke="#374151"
              strokeWidth="1"
            />
          ))}
          
          {/* Area under curve */}
          <path
            d={`${pathData} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`}
            fill="url(#lineGradient)"
          />
          
          {/* Line */}
          <path
            d={pathData}
            stroke={colors[0]}
            strokeWidth="3"
            fill="none"
            className="drop-shadow-sm"
          />
          
          {/* Points */}
          {points.map((point, index) => (
            <circle
              key={index}
              cx={point.x}
              cy={point.y}
              r="4"
              fill={colors[0]}
              stroke="#1f2937"
              strokeWidth="2"
              className="hover:r-6 transition-all"
            />
          ))}
          
          {/* Labels */}
          {points.map((point, index) => (
            <text
              key={index}
              x={point.x}
              y={height - padding + 20}
              textAnchor="middle"
              className="text-xs fill-gray-400"
            >
              {point.key}
            </text>
          ))}
        </svg>
      </div>
    );
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      <h3 className="text-lg font-semibold mb-6 text-white">{title}</h3>
      <div className="overflow-x-auto">
        {type === 'bar' && renderBarChart()}
        {type === 'pie' && renderPieChart()}
        {type === 'line' && renderLineChart()}
      </div>
    </div>
  );
};

export default Chart;