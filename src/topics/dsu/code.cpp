#include <bits/stdc++.h>
using namespace std;

// Disjoint sets with union by size and path compression. 0-indexed. Almost O(1) per operation.
struct DSU {
    vector<int> parent, size;
    int components;
    DSU(int n) : parent(n), size(n, 1), components(n) {
        iota(parent.begin(), parent.end(), 0); // @init
    }
    int find(int v) {
        if (parent[v] == v) return v; // @root
        return parent[v] = find(parent[v]); // @compress
    }
    // Returns false if a and b were already in the same set.
    bool unite(int a, int b) {
        a = find(a), b = find(b); // @find
        if (a == b) return false; // @same
        if (size[a] < size[b]) swap(a, b); // @swap
        parent[b] = a; // @link
        size[a] += size[b];
        components--;
        return true;
    }
};
