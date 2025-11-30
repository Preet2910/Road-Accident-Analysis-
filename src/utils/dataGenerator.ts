import { AccidentData } from '../types';

// Generate sample accident data for demonstration
export function generateSampleAccidents(count: number = 500): AccidentData[] {
  const accidents: AccidentData[] = [];
  
  const severities: AccidentData['severity'][] = ['Fatal', 'Serious', 'Minor'];
  const weathers = ['Clear', 'Rain', 'Fog', 'Snow', 'Cloudy', 'Windy'];
  const roadTypes = ['Highway', 'Urban', 'Rural', 'Residential', 'Commercial'];
  const locations = [
    'Main Street Intersection', 'Highway 101 Mile 45', 'Downtown Circle',
    'Oak Avenue Bridge', 'Industrial Zone', 'School District',
    'Shopping Center', 'Residential Area', 'Business District'
  ];

  // Create clusters for realistic black spot simulation
  const clusters = [
    { lat: 37.7749, lng: -122.4194, weight: 0.3 }, // San Francisco
    { lat: 37.7849, lng: -122.4094, weight: 0.2 }, // Cluster 1
    { lat: 37.7649, lng: -122.4294, weight: 0.25 }, // Cluster 2
    { lat: 37.7949, lng: -122.3994, weight: 0.15 }, // Cluster 3
    { lat: 37.7549, lng: -122.4394, weight: 0.1 }  // Cluster 4
  ];

  for (let i = 0; i < count; i++) {
    // Choose cluster based on weight
    const rand = Math.random();
    let cumulativeWeight = 0;
    let selectedCluster = clusters[0];

    for (const cluster of clusters) {
      cumulativeWeight += cluster.weight;
      if (rand <= cumulativeWeight) {
        selectedCluster = cluster;
        break;
      }
    }

    // Add some randomness around the cluster center
    const lat = selectedCluster.lat + (Math.random() - 0.5) * 0.1;
    const lng = selectedCluster.lng + (Math.random() - 0.5) * 0.1;

    // Generate random date within the last 2 years
    const startDate = new Date();
    startDate.setFullYear(startDate.getFullYear() - 2);
    const endDate = new Date();
    const randomDate = new Date(startDate.getTime() + Math.random() * (endDate.getTime() - startDate.getTime()));

    // Generate random time with higher probability during rush hours
    let hour;
    const timeRand = Math.random();
    if (timeRand < 0.3) {
      hour = Math.floor(Math.random() * 3) + 7; // 7-10 AM
    } else if (timeRand < 0.6) {
      hour = Math.floor(Math.random() * 3) + 17; // 5-8 PM
    } else {
      hour = Math.floor(Math.random() * 24);
    }

    const minute = Math.floor(Math.random() * 60);
    const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;

    accidents.push({
      id: `accident-${i + 1}`,
      latitude: lat,
      longitude: lng,
      severity: severities[Math.floor(Math.random() * severities.length)],
      date: randomDate.toISOString().split('T')[0],
      time: time,
      weather: weathers[Math.floor(Math.random() * weathers.length)],
      roadType: roadTypes[Math.floor(Math.random() * roadTypes.length)],
      location: locations[Math.floor(Math.random() * locations.length)],
      vehicles: Math.floor(Math.random() * 4) + 1,
      casualties: Math.floor(Math.random() * 5)
    });
  }

  return accidents;
}