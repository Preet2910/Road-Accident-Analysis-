import React, { useState, useEffect } from 'react';
import { TrendingUp, MapPin, AlertTriangle, BarChart3, Clock, Cloud } from 'lucide-react';
import { AccidentData, AnalysisResult } from '../types';
import { AccidentAnalyzer } from '../utils/algorithms';
import { generateSampleAccidents } from '../utils/dataGenerator';
import AccidentMap from './AccidentMap';
import StatCard from './StatCard';
import Chart from './Chart';
import BlackSpotsList from './BlackSpotsList';
import AlgorithmPerformance from './AlgorithmPerformance';

const Dashboard: React.FC = () => {
  const [accidents, setAccidents] = useState<AccidentData[]>([]);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'blackspots' | 'performance'>('overview');

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      
      // Simulate loading time
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const sampleAccidents = generateSampleAccidents(500);
      setAccidents(sampleAccidents);
      
      const analyzer = new AccidentAnalyzer();
      const result = analyzer.analyzeAccidents(sampleAccidents);
      setAnalysis(result);
      
      setLoading(false);
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-300 text-lg">Analyzing accident data...</p>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <p className="text-gray-300 text-lg">Failed to load analysis data</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="h-8 w-8 text-orange-500" />
            <h1 className="text-2xl font-bold">Road Safety Analytics</h1>
          </div>
          <div className="flex space-x-4">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2 rounded-lg transition-all ${
                activeTab === 'overview'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('blackspots')}
              className={`px-4 py-2 rounded-lg transition-all ${
                activeTab === 'blackspots'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Black Spots
            </button>
            <button
              onClick={() => setActiveTab('performance')}
              className={`px-4 py-2 rounded-lg transition-all ${
                activeTab === 'performance'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Algorithms
            </button>
          </div>
        </div>
      </header>

      <main className="p-6">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                title="Total Accidents"
                value={analysis.totalAccidents.toLocaleString()}
                icon={<TrendingUp className="h-6 w-6 text-red-500" />}
                trend="+12%"
                trendUp={false}
              />
              <StatCard
                title="Black Spots Detected"
                value={analysis.blackSpots.length.toString()}
                icon={<MapPin className="h-6 w-6 text-orange-500" />}
                trend="+3"
                trendUp={false}
              />
              <StatCard
                title="High Risk Areas"
                value={analysis.blackSpots.filter(spot => spot.riskLevel === 'High').length.toString()}
                icon={<AlertTriangle className="h-6 w-6 text-yellow-500" />}
                trend="Critical"
              />
              <StatCard
                title="Analysis Complete"
                value="100%"
                icon={<BarChart3 className="h-6 w-6 text-green-500" />}
                trend="Real-time"
                trendUp={true}
              />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Chart
                title="Accident Severity Distribution"
                data={analysis.severityDistribution}
                type="pie"
                colors={['#ef4444', '#f97316', '#22c55e']}
              />
              <Chart
                title="Time Distribution"
                data={analysis.timeDistribution}
                type="bar"
                colors={['#3b82f6', '#8b5cf6', '#06b6d4', '#f59e0b']}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Chart
                title="Weather Conditions"
                data={analysis.weatherDistribution}
                type="bar"
                colors={['#10b981', '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b']}
              />
              <Chart
                title="Monthly Trends"
                data={analysis.monthlyTrends.reduce((acc, item) => {
                  acc[item.month] = item.accidents;
                  return acc;
                }, {} as { [key: string]: number })}
                type="line"
                colors={['#3b82f6']}
              />
            </div>

            {/* Map */}
            <div className="bg-gray-800 rounded-lg p-6">
              <h3 className="text-xl font-semibold mb-4 flex items-center">
                <MapPin className="h-5 w-5 mr-2 text-blue-500" />
                Accident Locations & Black Spots
              </h3>
              <AccidentMap accidents={accidents} blackSpots={analysis.blackSpots} />
            </div>
          </div>
        )}

        {activeTab === 'blackspots' && (
          <BlackSpotsList blackSpots={analysis.blackSpots} />
        )}

        {activeTab === 'performance' && (
          <AlgorithmPerformance accidents={accidents} />
        )}
      </main>
    </div>
  );
};

export default Dashboard;