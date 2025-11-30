export interface AccidentData {
  id: string;
  latitude: number;
  longitude: number;
  severity: 'Fatal' | 'Serious' | 'Minor';
  date: string;
  time: string;
  weather: string;
  roadType: string;
  location: string;
  vehicles: number;
  casualties: number;
}

export interface BlackSpot {
  id: string;
  latitude: number;
  longitude: number;
  accidentCount: number;
  severity: number;
  riskLevel: 'High' | 'Medium' | 'Low';
  radius: number;
}

export interface RoadNetwork {
  nodes: Map<string, { lat: number; lng: number; connections: string[] }>;
  edges: Map<string, { from: string; to: string; weight: number; accidents: number }>;
}

export interface AnalysisResult {
  totalAccidents: number;
  blackSpots: BlackSpot[];
  severityDistribution: { [key: string]: number };
  timeDistribution: { [key: string]: number };
  weatherDistribution: { [key: string]: number };
  monthlyTrends: { month: string; accidents: number }[];
}