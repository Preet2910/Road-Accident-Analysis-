import React, { useState, useEffect } from 'react';
import { Clock, Zap, Database, TrendingUp, Play, CheckCircle } from 'lucide-react';
import { AccidentData } from '../types';
import { SortingAlgorithms, SearchAlgorithms, KMeansClusterer } from '../utils/algorithms';
import { AccidentHashTable, BST, PriorityQueue, Graph } from '../utils/dataStructures';

interface AlgorithmPerformanceProps {
  accidents: AccidentData[];
}

interface PerformanceResult {
  algorithm: string;
  operation: string;
  time: number;
  dataSize: number;
  result: any;
}

const AlgorithmPerformance: React.FC<AlgorithmPerformanceProps> = ({ accidents }) => {
  const [results, setResults] = useState<PerformanceResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [currentTest, setCurrentTest] = useState<string>('');

  const runPerformanceTests = async () => {
    setIsRunning(true);
    setResults([]);
    
    const testResults: PerformanceResult[] = [];

    // Test 1: Hash Table Operations
    setCurrentTest('Testing Hash Table operations...');
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const hashTable = new AccidentHashTable();
    const hashStart = performance.now();
    
    for (const accident of accidents) {
      hashTable.insert(accident.severity, accident);
    }
    
    const hashInsertTime = performance.now() - hashStart;
    
    const hashLookupStart = performance.now();
    const fatalAccidents = hashTable.get('Fatal');
    const hashLookupTime = performance.now() - hashLookupStart;
    
    testResults.push({
      algorithm: 'Hash Table',
      operation: 'Insert',
      time: hashInsertTime,
      dataSize: accidents.length,
      result: `${hashTable.size()} unique keys`
    });
    
    testResults.push({
      algorithm: 'Hash Table',
      operation: 'Lookup',
      time: hashLookupTime,
      dataSize: accidents.length,
      result: `${fatalAccidents.length} fatal accidents`
    });

    // Test 2: Binary Search Tree
    setCurrentTest('Testing Binary Search Tree operations...');
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const bst = new BST<AccidentData>();
    const bstStart = performance.now();
    
    for (const accident of accidents) {
      bst.insert(accident, (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }
    
    const bstInsertTime = performance.now() - bstStart;
    
    const bstTraversalStart = performance.now();
    const sortedAccidents = bst.inOrderTraversal();
    const bstTraversalTime = performance.now() - bstTraversalStart;
    
    testResults.push({
      algorithm: 'Binary Search Tree',
      operation: 'Insert',
      time: bstInsertTime,
      dataSize: accidents.length,
      result: `${sortedAccidents.length} nodes`
    });
    
    testResults.push({
      algorithm: 'Binary Search Tree',
      operation: 'Traversal',
      time: bstTraversalTime,
      dataSize: accidents.length,
      result: 'Chronologically sorted'
    });

    // Test 3: Priority Queue
    setCurrentTest('Testing Priority Queue operations...');
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const pq = new PriorityQueue<AccidentData>();
    const pqStart = performance.now();
    
    for (const accident of accidents) {
      const priority = (accident.severity === 'Fatal' ? 3 : accident.severity === 'Serious' ? 2 : 1) * 100 + accident.casualties;
      pq.enqueue(accident, priority);
    }
    
    const pqInsertTime = performance.now() - pqStart;
    
    const pqDequeueStart = performance.now();
    const topAccidents = [];
    for (let i = 0; i < Math.min(10, accidents.length); i++) {
      const accident = pq.dequeue();
      if (accident) topAccidents.push(accident);
    }
    const pqDequeueTime = performance.now() - pqDequeueStart;
    
    testResults.push({
      algorithm: 'Priority Queue',
      operation: 'Enqueue',
      time: pqInsertTime,
      dataSize: accidents.length,
      result: `${accidents.length} items queued`
    });
    
    testResults.push({
      algorithm: 'Priority Queue',
      operation: 'Dequeue Top 10',
      time: pqDequeueTime,
      dataSize: accidents.length,
      result: `${topAccidents.length} high-priority items`
    });

    // Test 4: Quick Sort
    setCurrentTest('Testing Quick Sort algorithm...');
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const quickSortStart = performance.now();
    const quickSorted = SortingAlgorithms.quickSort(
      [...accidents],
      (a, b) => b.casualties - a.casualties
    );
    const quickSortTime = performance.now() - quickSortStart;
    
    testResults.push({
      algorithm: 'Quick Sort',
      operation: 'Sort by casualties',
      time: quickSortTime,
      dataSize: accidents.length,
      result: `Sorted ${quickSorted.length} records`
    });

    // Test 5: Merge Sort
    setCurrentTest('Testing Merge Sort algorithm...');
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const mergeSortStart = performance.now();
    const mergeSorted = SortingAlgorithms.mergeSort(
      [...accidents],
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    const mergeSortTime = performance.now() - mergeSortStart;
    
    testResults.push({
      algorithm: 'Merge Sort',
      operation: 'Sort by date',
      time: mergeSortTime,
      dataSize: accidents.length,
      result: `Sorted ${mergeSorted.length} records`
    });

    // Test 6: Binary Search
    setCurrentTest('Testing Binary Search algorithm...');
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const sortedByCasualties = SortingAlgorithms.quickSort(
      [...accidents],
      (a, b) => a.casualties - b.casualties
    );
    
    const binarySearchStart = performance.now();
    const targetCasualties = 3;
    const searchIndex = SearchAlgorithms.binarySearch(
      sortedByCasualties,
      { casualties: targetCasualties } as AccidentData,
      (a, b) => a.casualties - b.casualties
    );
    const binarySearchTime = performance.now() - binarySearchStart;
    
    testResults.push({
      algorithm: 'Binary Search',
      operation: 'Find by casualties',
      time: binarySearchTime,
      dataSize: accidents.length,
      result: searchIndex >= 0 ? `Found at index ${searchIndex}` : 'Not found'
    });

    // Test 7: K-Means Clustering
    setCurrentTest('Testing K-Means Clustering algorithm...');
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const clusterer = new KMeansClusterer(5);
    const clusterStart = performance.now();
    const blackSpots = clusterer.cluster(accidents);
    const clusterTime = performance.now() - clusterStart;
    
    testResults.push({
      algorithm: 'K-Means Clustering',
      operation: 'Detect black spots',
      time: clusterTime,
      dataSize: accidents.length,
      result: `${blackSpots.length} black spots detected`
    });

    // Test 8: Graph Operations
    setCurrentTest('Testing Graph algorithms...');
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const graph = new Graph();
    const graphStart = performance.now();
    
    // Create a simple road network
    const nodes = ['A', 'B', 'C', 'D', 'E', 'F'];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        graph.addEdge(nodes[i], nodes[j], Math.random() * 100);
      }
    }
    
    const shortestPath = graph.dijkstra('A', 'F');
    const graphTime = performance.now() - graphStart;
    
    testResults.push({
      algorithm: 'Graph (Dijkstra)',
      operation: 'Shortest path',
      time: graphTime,
      dataSize: nodes.length,
      result: shortestPath ? `Path: ${shortestPath.path.join(' → ')}` : 'No path found'
    });

    setResults(testResults);
    setIsRunning(false);
    setCurrentTest('');
  };

  const formatTime = (time: number): string => {
    if (time < 1) return `${(time * 1000).toFixed(2)}μs`;
    if (time < 1000) return `${time.toFixed(2)}ms`;
    return `${(time / 1000).toFixed(2)}s`;
  };

  const getComplexityColor = (algorithm: string): string => {
    const complexities: { [key: string]: string } = {
      'Hash Table': 'text-green-500',
      'Binary Search Tree': 'text-blue-500',
      'Priority Queue': 'text-purple-500',
      'Quick Sort': 'text-orange-500',
      'Merge Sort': 'text-yellow-500',
      'Binary Search': 'text-green-500',
      'K-Means Clustering': 'text-red-500',
      'Graph (Dijkstra)': 'text-indigo-500'
    };
    return complexities[algorithm] || 'text-gray-500';
  };

  const getComplexityNotation = (algorithm: string): string => {
    const complexities: { [key: string]: string } = {
      'Hash Table': 'O(1) avg',
      'Binary Search Tree': 'O(log n) avg',
      'Priority Queue': 'O(log n)',
      'Quick Sort': 'O(n log n) avg',
      'Merge Sort': 'O(n log n)',
      'Binary Search': 'O(log n)',
      'K-Means Clustering': 'O(n²k)',
      'Graph (Dijkstra)': 'O((V + E) log V)'
    };
    return complexities[algorithm] || 'O(n)';
  };

  return (
    <div className="space-y-6">
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold flex items-center">
            <Zap className="h-6 w-6 mr-2 text-yellow-500" />
            Algorithm Performance Analysis
          </h2>
          <button
            onClick={runPerformanceTests}
            disabled={isRunning}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
          >
            {isRunning ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Running Tests...</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                <span>Run Performance Tests</span>
              </>
            )}
          </button>
        </div>

        {isRunning && (
          <div className="mb-6 p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg">
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
              <span className="text-blue-300">{currentTest}</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-700 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Database className="h-5 w-5 text-blue-500" />
              <span className="text-sm text-gray-400">Data Size</span>
            </div>
            <div className="text-2xl font-bold text-white">{accidents.length.toLocaleString()}</div>
          </div>
          
          <div className="bg-gray-700 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Clock className="h-5 w-5 text-green-500" />
              <span className="text-sm text-gray-400">Tests Run</span>
            </div>
            <div className="text-2xl font-bold text-white">{results.length}</div>
          </div>
          
          <div className="bg-gray-700 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <TrendingUp className="h-5 w-5 text-purple-500" />
              <span className="text-sm text-gray-400">Avg Time</span>
            </div>
            <div className="text-2xl font-bold text-white">
              {results.length > 0 ? formatTime(results.reduce((sum, r) => sum + r.time, 0) / results.length) : '0ms'}
            </div>
          </div>
          
          <div className="bg-gray-700 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <CheckCircle className="h-5 w-5 text-orange-500" />
              <span className="text-sm text-gray-400">Status</span>
            </div>
            <div className="text-2xl font-bold text-white">
              {isRunning ? 'Running' : results.length > 0 ? 'Complete' : 'Ready'}
            </div>
          </div>
        </div>
      </div>

      {results.length > 0 && (
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold mb-4">Performance Results</h3>
          
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left py-3 px-4 font-medium text-gray-400">Algorithm</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-400">Operation</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-400">Time Complexity</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-400">Execution Time</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-400">Data Size</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-400">Result</th>
                </tr>
              </thead>
              <tbody>
                {results.map((result, index) => (
                  <tr key={index} className="border-b border-gray-700 hover:bg-gray-750">
                    <td className="py-3 px-4">
                      <span className={`font-medium ${getComplexityColor(result.algorithm)}`}>
                        {result.algorithm}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-300">{result.operation}</td>
                    <td className="py-3 px-4">
                      <span className="font-mono text-xs bg-gray-700 px-2 py-1 rounded">
                        {getComplexityNotation(result.algorithm)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-mono text-yellow-400">
                        {formatTime(result.time)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-300">{result.dataSize.toLocaleString()}</td>
                    <td className="py-3 px-4 text-gray-300">{result.result}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h3 className="text-lg font-semibold mb-4">Data Structures & Algorithms Overview</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-white mb-3">Data Structures Used</h4>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                <span className="text-sm text-gray-300">Hash Tables for O(1) lookups</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                <span className="text-sm text-gray-300">Binary Search Trees for ordered data</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                <span className="text-sm text-gray-300">Priority Queues for ranking</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                <span className="text-sm text-gray-300">Graphs for road networks</span>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="font-medium text-white mb-3">Algorithms Implemented</h4>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-red-500"></span>
                <span className="text-sm text-gray-300">K-Means Clustering for black spot detection</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                <span className="text-sm text-gray-300">Quick Sort for efficient sorting</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
                <span className="text-sm text-gray-300">Merge Sort for stable sorting</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                <span className="text-sm text-gray-300">Binary Search for fast lookups</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                <span className="text-sm text-gray-300">Dijkstra's Algorithm for shortest paths</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlgorithmPerformance;