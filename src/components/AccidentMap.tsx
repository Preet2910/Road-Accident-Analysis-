import React, { useState } from 'react';
import { MapPin, AlertTriangle, Info } from 'lucide-react';
import { AccidentData, BlackSpot } from '../types';

interface AccidentMapProps {
  accidents: AccidentData[];
  blackSpots: BlackSpot[];
}

const AccidentMap: React.FC<AccidentMapProps> = ({ accidents, blackSpots }) => {
  const [selectedSpot, setSelectedSpot] = useState<BlackSpot | null>(null);
  const [showAccidents, setShowAccidents] = useState(false);

  // Calculate bounds for all points
  const allLats = [
    ...accidents.map(a => a.latitude),
    ...blackSpots.map(b => b.latitude)
  ];
  const allLngs = [
    ...accidents.map(a => a.longitude),
    ...blackSpots.map(b => b.longitude)
  ];

  const minLat = Math.min(...allLats);
  const maxLat = Math.max(...allLats);
  const minLng = Math.min(...allLngs);
  const maxLng = Math.max(...allLngs);

  const mapWidth = 800;
  const mapHeight = 500;
  const padding = 40;

  const latRange = maxLat - minLat;
  const lngRange = maxLng - minLng;

  const getMapCoordinates = (lat: number, lng: number) => {
    const x = padding + ((lng - minLng) / lngRange) * (mapWidth - 2 * padding);
    const y = padding + ((maxLat - lat) / latRange) * (mapHeight - 2 * padding);
    return { x, y };
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'Fatal': return '#ef4444';
      case 'Serious': return '#f97316';
      case 'Minor': return '#22c55e';
      default: return '#6b7280';
    }
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'High': return '#dc2626';
      case 'Medium': return '#f59e0b';
      case 'Low': return '#10b981';
      default: return '#6b7280';
    }
  };

  return (
    <div className="relative">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowAccidents(!showAccidents)}
            className={`px-3 py-1 rounded-lg text-sm transition-all ${
              showAccidents
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {showAccidents ? 'Hide' : 'Show'} Accidents
          </button>
          <div className="flex items-center space-x-2 text-sm text-gray-400">
            <Info className="h-4 w-4" />
            <span>Click on black spots for details</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-4 text-sm">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 rounded-full bg-red-600"></div>
            <span className="text-gray-400">High Risk</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 rounded-full bg-yellow-600"></div>
            <span className="text-gray-400">Medium Risk</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 rounded-full bg-green-600"></div>
            <span className="text-gray-400">Low Risk</span>
          </div>
        </div>
      </div>

      <div className="bg-gray-700 rounded-lg p-4 overflow-hidden">
        <svg width={mapWidth} height={mapHeight} className="border border-gray-600 rounded">
          {/* Grid lines */}
          {[0, 1, 2, 3, 4].map(i => (
            <g key={i}>
              <line
                x1={padding + i * (mapWidth - 2 * padding) / 4}
                y1={padding}
                x2={padding + i * (mapWidth - 2 * padding) / 4}
                y2={mapHeight - padding}
                stroke="#374151"
                strokeWidth="1"
                strokeDasharray="2,2"
              />
              <line
                x1={padding}
                y1={padding + i * (mapHeight - 2 * padding) / 4}
                x2={mapWidth - padding}
                y2={padding + i * (mapHeight - 2 * padding) / 4}
                stroke="#374151"
                strokeWidth="1"
                strokeDasharray="2,2"
              />
            </g>
          ))}

          {/* Accident points */}
          {showAccidents && accidents.map((accident, index) => {
            const coords = getMapCoordinates(accident.latitude, accident.longitude);
            return (
              <circle
                key={accident.id}
                cx={coords.x}
                cy={coords.y}
                r="2"
                fill={getSeverityColor(accident.severity)}
                opacity="0.6"
                className="hover:opacity-100 transition-opacity"
              >
                <title>{`${accident.severity} accident at ${accident.location}`}</title>
              </circle>
            );
          })}

          {/* Black spots */}
          {blackSpots.map((spot, index) => {
            const coords = getMapCoordinates(spot.latitude, spot.longitude);
            return (
              <g key={spot.id}>
                {/* Risk radius */}
                <circle
                  cx={coords.x}
                  cy={coords.y}
                  r={Math.min(50, Math.max(15, spot.accidentCount * 2))}
                  fill={getRiskColor(spot.riskLevel)}
                  opacity="0.2"
                  className="hover:opacity-30 transition-opacity"
                />
                
                {/* Center point */}
                <circle
                  cx={coords.x}
                  cy={coords.y}
                  r="8"
                  fill={getRiskColor(spot.riskLevel)}
                  stroke="#1f2937"
                  strokeWidth="2"
                  className="hover:r-10 transition-all cursor-pointer"
                  onClick={() => setSelectedSpot(spot)}
                />
                
                {/* Accident count label */}
                <text
                  x={coords.x}
                  y={coords.y + 2}
                  textAnchor="middle"
                  className="text-xs fill-white font-bold pointer-events-none"
                >
                  {spot.accidentCount}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Black spot details modal */}
      {selectedSpot && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4 border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center">
                <AlertTriangle className="h-5 w-5 mr-2 text-orange-500" />
                Black Spot Details
              </h3>
              <button
                onClick={() => setSelectedSpot(null)}
                className="text-gray-400 hover:text-white"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400">Location:</span>
                <span className="text-white">
                  {selectedSpot.latitude.toFixed(4)}, {selectedSpot.longitude.toFixed(4)}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-400">Accidents:</span>
                <span className="text-white font-semibold">{selectedSpot.accidentCount}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-400">Risk Level:</span>
                <span className={`font-semibold ${
                  selectedSpot.riskLevel === 'High' ? 'text-red-500' :
                  selectedSpot.riskLevel === 'Medium' ? 'text-yellow-500' :
                  'text-green-500'
                }`}>
                  {selectedSpot.riskLevel}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-400">Severity Score:</span>
                <span className="text-white">{selectedSpot.severity}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-400">Coverage Radius:</span>
                <span className="text-white">{selectedSpot.radius}m</span>
              </div>
            </div>
            
            <div className="mt-6 pt-4 border-t border-gray-700">
              <p className="text-sm text-gray-400">
                This black spot was detected using K-means clustering algorithm with a priority queue ranking system.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccidentMap;