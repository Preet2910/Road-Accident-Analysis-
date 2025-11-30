import React, { useState } from 'react';
import { AlertTriangle, MapPin, TrendingUp, Filter } from 'lucide-react';
import { BlackSpot } from '../types';

interface BlackSpotsListProps {
  blackSpots: BlackSpot[];
}

const BlackSpotsList: React.FC<BlackSpotsListProps> = ({ blackSpots }) => {
  const [filter, setFilter] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');
  const [sortBy, setSortBy] = useState<'accidents' | 'severity' | 'risk'>('accidents');

  const filteredSpots = blackSpots.filter(spot => 
    filter === 'All' || spot.riskLevel === filter
  );

  const sortedSpots = [...filteredSpots].sort((a, b) => {
    switch (sortBy) {
      case 'accidents':
        return b.accidentCount - a.accidentCount;
      case 'severity':
        return b.severity - a.severity;
      case 'risk':
        const riskOrder = { High: 3, Medium: 2, Low: 1 };
        return riskOrder[b.riskLevel] - riskOrder[a.riskLevel];
      default:
        return 0;
    }
  });

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'High': return 'text-red-500 bg-red-500/10 border-red-500/20';
      case 'Medium': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
      case 'Low': return 'text-green-500 bg-green-500/10 border-green-500/20';
      default: return 'text-gray-500 bg-gray-500/10 border-gray-500/20';
    }
  };

  const getRiskIcon = (riskLevel: string) => {
    switch (riskLevel) {
      case 'High': return '🔴';
      case 'Medium': return '🟡';
      case 'Low': return '🟢';
      default: return '⚪';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold flex items-center">
            <AlertTriangle className="h-6 w-6 mr-2 text-orange-500" />
            Black Spots Analysis
          </h2>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-gray-400" />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
                className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-1 text-sm"
              >
                <option value="All">All Risk Levels</option>
                <option value="High">High Risk</option>
                <option value="Medium">Medium Risk</option>
                <option value="Low">Low Risk</option>
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-gray-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-1 text-sm"
              >
                <option value="accidents">Sort by Accidents</option>
                <option value="severity">Sort by Severity</option>
                <option value="risk">Sort by Risk Level</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <div className="bg-gray-700 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Total Black Spots</span>
              <span className="text-2xl font-bold text-white">{blackSpots.length}</span>
            </div>
          </div>
          <div className="bg-gray-700 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">High Risk Areas</span>
              <span className="text-2xl font-bold text-red-500">
                {blackSpots.filter(spot => spot.riskLevel === 'High').length}
              </span>
            </div>
          </div>
          <div className="bg-gray-700 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Total Accidents</span>
              <span className="text-2xl font-bold text-orange-500">
                {blackSpots.reduce((sum, spot) => sum + spot.accidentCount, 0)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {sortedSpots.map((spot, index) => (
          <div
            key={spot.id}
            className={`bg-gray-800 rounded-lg p-6 border ${getRiskColor(spot.riskLevel)} hover:scale-105 transition-transform`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <span className="text-2xl">{getRiskIcon(spot.riskLevel)}</span>
                <span className="text-lg font-semibold">#{index + 1}</span>
              </div>
              <div className={`px-3 py-1 rounded-full text-sm font-medium border ${getRiskColor(spot.riskLevel)}`}>
                {spot.riskLevel} Risk
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-400">Location</span>
              </div>
              <div className="ml-6 text-sm text-white font-mono">
                {spot.latitude.toFixed(6)}, {spot.longitude.toFixed(6)}
              </div>

              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <div className="text-sm text-gray-400">Accidents</div>
                  <div className="text-xl font-bold text-white">{spot.accidentCount}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-400">Severity</div>
                  <div className="text-xl font-bold text-white">{spot.severity}</div>
                </div>
              </div>

              <div className="mt-4 p-3 bg-gray-700 rounded-lg">
                <div className="text-sm text-gray-400 mb-1">Coverage Area</div>
                <div className="text-white font-semibold">{spot.radius}m radius</div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-gray-700">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-400">Priority Score</span>
                <div className="flex space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className={`w-2 h-2 rounded-full ${
                        i < Math.min(5, Math.floor(spot.accidentCount / 5) + 1)
                          ? spot.riskLevel === 'High' ? 'bg-red-500' :
                            spot.riskLevel === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'
                          : 'bg-gray-600'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {sortedSpots.length === 0 && (
        <div className="text-center py-12">
          <AlertTriangle className="h-12 w-12 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400">No black spots found matching the current filter.</p>
        </div>
      )}
    </div>
  );
};

export default BlackSpotsList;