// Hash Table implementation for fast accident lookups
export class AccidentHashTable {
  private table: Map<string, any[]> = new Map();

  insert(key: string, value: any): void {
    if (!this.table.has(key)) {
      this.table.set(key, []);
    }
    this.table.get(key)!.push(value);
  }

  get(key: string): any[] {
    return this.table.get(key) || [];
  }

  getAllKeys(): string[] {
    return Array.from(this.table.keys());
  }

  size(): number {
    return this.table.size;
  }
}

// Binary Search Tree for efficient data sorting and searching
export class BST<T> {
  private root: BSTNode<T> | null = null;

  insert(value: T, compareFn: (a: T, b: T) => number): void {
    this.root = this.insertNode(this.root, value, compareFn);
  }

  private insertNode(node: BSTNode<T> | null, value: T, compareFn: (a: T, b: T) => number): BSTNode<T> {
    if (!node) {
      return new BSTNode(value);
    }

    if (compareFn(value, node.value) < 0) {
      node.left = this.insertNode(node.left, value, compareFn);
    } else {
      node.right = this.insertNode(node.right, value, compareFn);
    }

    return node;
  }

  inOrderTraversal(): T[] {
    const result: T[] = [];
    this.inOrder(this.root, result);
    return result;
  }

  private inOrder(node: BSTNode<T> | null, result: T[]): void {
    if (node) {
      this.inOrder(node.left, result);
      result.push(node.value);
      this.inOrder(node.right, result);
    }
  }
}

class BSTNode<T> {
  constructor(
    public value: T,
    public left: BSTNode<T> | null = null,
    public right: BSTNode<T> | null = null
  ) {}
}

// Priority Queue for ranking black spots
export class PriorityQueue<T> {
  private heap: { item: T; priority: number }[] = [];

  enqueue(item: T, priority: number): void {
    this.heap.push({ item, priority });
    this.heapifyUp(this.heap.length - 1);
  }

  dequeue(): T | null {
    if (this.heap.length === 0) return null;

    const max = this.heap[0];
    const last = this.heap.pop()!;

    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.heapifyDown(0);
    }

    return max.item;
  }

  private heapifyUp(index: number): void {
    const parentIndex = Math.floor((index - 1) / 2);
    if (parentIndex >= 0 && this.heap[parentIndex].priority < this.heap[index].priority) {
      [this.heap[parentIndex], this.heap[index]] = [this.heap[index], this.heap[parentIndex]];
      this.heapifyUp(parentIndex);
    }
  }

  private heapifyDown(index: number): void {
    const leftChild = 2 * index + 1;
    const rightChild = 2 * index + 2;
    let largest = index;

    if (leftChild < this.heap.length && this.heap[leftChild].priority > this.heap[largest].priority) {
      largest = leftChild;
    }

    if (rightChild < this.heap.length && this.heap[rightChild].priority > this.heap[largest].priority) {
      largest = rightChild;
    }

    if (largest !== index) {
      [this.heap[index], this.heap[largest]] = [this.heap[largest], this.heap[index]];
      this.heapifyDown(largest);
    }
  }

  isEmpty(): boolean {
    return this.heap.length === 0;
  }

  size(): number {
    return this.heap.length;
  }
}

// Graph implementation for road network analysis
export class Graph {
  private adjacencyList: Map<string, { node: string; weight: number }[]> = new Map();

  addVertex(vertex: string): void {
    if (!this.adjacencyList.has(vertex)) {
      this.adjacencyList.set(vertex, []);
    }
  }

  addEdge(vertex1: string, vertex2: string, weight: number): void {
    this.addVertex(vertex1);
    this.addVertex(vertex2);
    
    this.adjacencyList.get(vertex1)!.push({ node: vertex2, weight });
    this.adjacencyList.get(vertex2)!.push({ node: vertex1, weight });
  }

  getNeighbors(vertex: string): { node: string; weight: number }[] {
    return this.adjacencyList.get(vertex) || [];
  }

  getAllVertices(): string[] {
    return Array.from(this.adjacencyList.keys());
  }

  // Dijkstra's algorithm for shortest path
  dijkstra(start: string, end: string): { path: string[]; distance: number } | null {
    const distances: Map<string, number> = new Map();
    const previous: Map<string, string | null> = new Map();
    const unvisited = new Set<string>();

    // Initialize distances
    for (const vertex of this.getAllVertices()) {
      distances.set(vertex, vertex === start ? 0 : Infinity);
      previous.set(vertex, null);
      unvisited.add(vertex);
    }

    while (unvisited.size > 0) {
      // Find unvisited vertex with minimum distance
      let current = '';
      let minDistance = Infinity;
      for (const vertex of unvisited) {
        if (distances.get(vertex)! < minDistance) {
          minDistance = distances.get(vertex)!;
          current = vertex;
        }
      }

      if (current === end) break;
      if (minDistance === Infinity) break;

      unvisited.delete(current);

      // Update distances to neighbors
      for (const neighbor of this.getNeighbors(current)) {
        const alt = distances.get(current)! + neighbor.weight;
        if (alt < distances.get(neighbor.node)!) {
          distances.set(neighbor.node, alt);
          previous.set(neighbor.node, current);
        }
      }
    }

    // Reconstruct path
    const path: string[] = [];
    let current = end;
    while (current !== null) {
      path.unshift(current);
      current = previous.get(current)!;
    }

    return path[0] === start ? { path, distance: distances.get(end)! } : null;
  }
}