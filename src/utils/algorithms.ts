import { AccidentData, BlackSpot, AnalysisResult } from '../types';
import { AccidentHashTable, BST, PriorityQueue } from './dataStructures';

// K-means clustering algorithm for black spot detection
export class KMeansClusterer {
  private k: number;
  private maxIterations: number;

  constructor(k: number = 5, maxIterations: number = 100) {
    this.k = k;
    this.maxIterations = maxIterations;
  }

  cluster(accidents: AccidentData[]): BlackSpot[] {
    if (accidents.length === 0) return [];

    // Initialize centroids randomly
    const centroids = this.initializeCentroids(accidents);
    let clusters: AccidentData[][] = [];

    for (let iter = 0; iter < this.maxIterations; iter++) {
      // Assign points to nearest centroid
      clusters = this.assignPointsToClusters(accidents, centroids);

      // Update centroids
      const newCentroids = this.updateCentroids(clusters);

      // Check for convergence
      if (this.hasConverged(centroids, newCentroids)) {
        break;
      }

      centroids.splice(0, centroids.length, ...newCentroids);
    }

    return this.createBlackSpots(clusters, centroids);
  }

  private initializeCentroids(accidents: AccidentData[]): { lat: number; lng: number }[] {
    const centroids: { lat: number; lng: number }[] = [];
    const minLat = Math.min(...accidents.map(a => a.latitude));
    const maxLat = Math.max(...accidents.map(a => a.latitude));
    const minLng = Math.min(...accidents.map(a => a.longitude));
    const maxLng = Math.max(...accidents.map(a => a.longitude));

    for (let i = 0; i < this.k; i++) {
      centroids.push({
        lat: minLat + Math.random() * (maxLat - minLat),
        lng: minLng + Math.random() * (maxLng - minLng)
      });
    }

    return centroids;
  }

  private assignPointsToClusters(accidents: AccidentData[], centroids: { lat: number; lng: number }[]): AccidentData[][] {
    const clusters: AccidentData[][] = Array(this.k).fill(null).map(() => []);

    for (const accident of accidents) {
      let nearestCentroid = 0;
      let minDistance = this.calculateDistance(accident, centroids[0]);

      for (let i = 1; i < centroids.length; i++) {
        const distance = this.calculateDistance(accident, centroids[i]);
        if (distance < minDistance) {
          minDistance = distance;
          nearestCentroid = i;
        }
      }

      clusters[nearestCentroid].push(accident);
    }

    return clusters;
  }

  private updateCentroids(clusters: AccidentData[][]): { lat: number; lng: number }[] {
    return clusters.map(cluster => {
      if (cluster.length === 0) {
        return { lat: 0, lng: 0 };
      }

      const sumLat = cluster.reduce((sum, accident) => sum + accident.latitude, 0);
      const sumLng = cluster.reduce((sum, accident) => sum + accident.longitude, 0);

      return {
        lat: sumLat / cluster.length,
        lng: sumLng / cluster.length
      };
    });
  }

  private hasConverged(oldCentroids: { lat: number; lng: number }[], newCentroids: { lat: number; lng: number }[]): boolean {
    const threshold = 0.0001;
    
    for (let i = 0; i < oldCentroids.length; i++) {
      const distance = Math.sqrt(
        Math.pow(oldCentroids[i].lat - newCentroids[i].lat, 2) +
        Math.pow(oldCentroids[i].lng - newCentroids[i].lng, 2)
      );
      if (distance > threshold) {
        return false;
      }
    }

    return true;
  }

  private calculateDistance(accident: AccidentData, centroid: { lat: number; lng: number }): number {
    return Math.sqrt(
      Math.pow(accident.latitude - centroid.lat, 2) +
      Math.pow(accident.longitude - centroid.lng, 2)
    );
  }

  private createBlackSpots(clusters: AccidentData[][], centroids: { lat: number; lng: number }[]): BlackSpot[] {
    return clusters
      .map((cluster, index) => {
        if (cluster.length === 0) return null;

        const severityWeight = cluster.reduce((sum, accident) => {
          return sum + (accident.severity === 'Fatal' ? 3 : accident.severity === 'Serious' ? 2 : 1);
        }, 0);

        const riskLevel = cluster.length >= 10 ? 'High' : cluster.length >= 5 ? 'Medium' : 'Low';

        return {
          id: `blackspot-${index}`,
          latitude: centroids[index].lat,
          longitude: centroids[index].lng,
          accidentCount: cluster.length,
          severity: severityWeight,
          riskLevel,
          radius: Math.min(200, Math.max(50, cluster.length * 10))
        } as BlackSpot;
      })
      .filter(spot => spot !== null) as BlackSpot[];
  }
}

// Sorting algorithms for data analysis
export class SortingAlgorithms {
  static quickSort<T>(arr: T[], compareFn: (a: T, b: T) => number): T[] {
    if (arr.length <= 1) return arr;

    const pivot = arr[Math.floor(arr.length / 2)];
    const left = arr.filter(x => compareFn(x, pivot) < 0);
    const middle = arr.filter(x => compareFn(x, pivot) === 0);
    const right = arr.filter(x => compareFn(x, pivot) > 0);

    return [
      ...this.quickSort(left, compareFn),
      ...middle,
      ...this.quickSort(right, compareFn)
    ];
  }

  static mergeSort<T>(arr: T[], compareFn: (a: T, b: T) => number): T[] {
    if (arr.length <= 1) return arr;

    const mid = Math.floor(arr.length / 2);
    const left = this.mergeSort(arr.slice(0, mid), compareFn);
    const right = this.mergeSort(arr.slice(mid), compareFn);

    return this.merge(left, right, compareFn);
  }

  private static merge<T>(left: T[], right: T[], compareFn: (a: T, b: T) => number): T[] {
    const result: T[] = [];
    let leftIndex = 0;
    let rightIndex = 0;

    while (leftIndex < left.length && rightIndex < right.length) {
      if (compareFn(left[leftIndex], right[rightIndex]) <= 0) {
        result.push(left[leftIndex]);
        leftIndex++;
      } else {
        result.push(right[rightIndex]);
        rightIndex++;
      }
    }

    return result.concat(left.slice(leftIndex)).concat(right.slice(rightIndex));
  }
}

// Search algorithms
export class SearchAlgorithms {
  static binarySearch<T>(arr: T[], target: T, compareFn: (a: T, b: T) => number): number {
    let left = 0;
    let right = arr.length - 1;

    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      const comparison = compareFn(arr[mid], target);

      if (comparison === 0) {
        return mid;
      } else if (comparison < 0) {
        left = mid + 1;
      } else {
        right = mid - 1;
      }
    }

    return -1;
  }

  static linearSearch<T>(arr: T[], predicate: (item: T) => boolean): T[] {
    return arr.filter(predicate);
  }
}

// Main analysis engine
export class AccidentAnalyzer {
  private hashTable: AccidentHashTable;
  private bst: BST<AccidentData>;
  private clusterer: KMeansClusterer;

  constructor() {
    this.hashTable = new AccidentHashTable();
    this.bst = new BST<AccidentData>();
    this.clusterer = new KMeansClusterer();
  }

  analyzeAccidents(accidents: AccidentData[]): AnalysisResult {
    // Build hash table for fast lookups
    this.buildHashTable(accidents);

    // Build BST for sorted data
    this.buildBST(accidents);

    // Detect black spots using clustering
    const blackSpots = this.detectBlackSpots(accidents);

    // Generate analysis
    return {
      totalAccidents: accidents.length,
      blackSpots: this.rankBlackSpots(blackSpots),
      severityDistribution: this.calculateSeverityDistribution(accidents),
      timeDistribution: this.calculateTimeDistribution(accidents),
      weatherDistribution: this.calculateWeatherDistribution(accidents),
      monthlyTrends: this.calculateMonthlyTrends(accidents)
    };
  }

  private buildHashTable(accidents: AccidentData[]): void {
    for (const accident of accidents) {
      this.hashTable.insert(accident.severity, accident);
      this.hashTable.insert(accident.weather, accident);
      this.hashTable.insert(accident.roadType, accident);
    }
  }

  private buildBST(accidents: AccidentData[]): void {
    for (const accident of accidents) {
      this.bst.insert(accident, (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }
  }

  private detectBlackSpots(accidents: AccidentData[]): BlackSpot[] {
    return this.clusterer.cluster(accidents);
  }

  private rankBlackSpots(blackSpots: BlackSpot[]): BlackSpot[] {
    const priorityQueue = new PriorityQueue<BlackSpot>();
    
    for (const spot of blackSpots) {
      const priority = spot.accidentCount * 1000 + spot.severity * 100;
      priorityQueue.enqueue(spot, priority);
    }

    const rankedSpots: BlackSpot[] = [];
    while (!priorityQueue.isEmpty()) {
      const spot = priorityQueue.dequeue();
      if (spot) rankedSpots.push(spot);
    }

    return rankedSpots;
  }

  private calculateSeverityDistribution(accidents: AccidentData[]): { [key: string]: number } {
    const distribution: { [key: string]: number } = {};
    
    for (const accident of accidents) {
      distribution[accident.severity] = (distribution[accident.severity] || 0) + 1;
    }

    return distribution;
  }

  private calculateTimeDistribution(accidents: AccidentData[]): { [key: string]: number } {
    const distribution: { [key: string]: number } = {};
    
    for (const accident of accidents) {
      const hour = parseInt(accident.time.split(':')[0]);
      const timeSlot = this.getTimeSlot(hour);
      distribution[timeSlot] = (distribution[timeSlot] || 0) + 1;
    }

    return distribution;
  }

  private getTimeSlot(hour: number): string {
    if (hour >= 6 && hour < 12) return 'Morning';
    if (hour >= 12 && hour < 18) return 'Afternoon';
    if (hour >= 18 && hour < 24) return 'Evening';
    return 'Night';
  }

  private calculateWeatherDistribution(accidents: AccidentData[]): { [key: string]: number } {
    const distribution: { [key: string]: number } = {};
    
    for (const accident of accidents) {
      distribution[accident.weather] = (distribution[accident.weather] || 0) + 1;
    }

    return distribution;
  }

  private calculateMonthlyTrends(accidents: AccidentData[]): { month: string; accidents: number }[] {
    const monthly: { [key: string]: number } = {};
    
    for (const accident of accidents) {
      const month = new Date(accident.date).toLocaleString('default', { month: 'short' });
      monthly[month] = (monthly[month] || 0) + 1;
    }

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map(month => ({
      month,
      accidents: monthly[month] || 0
    }));
  }
}