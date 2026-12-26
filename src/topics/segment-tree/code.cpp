#include <bits/stdc++.h>
using namespace std;

// Point update, range sum. 0-indexed, ranges are half-open [l, r). O(log n) per operation.
struct SegTree {
    int n;
    vector<long long> t; // t[1] is the root, leaf i is t[n + i]
    SegTree(const vector<int> &a) : n(a.size()), t(2 * n) {
        for (int i = 0; i < n; i++) t[n + i] = a[i]; // @leaf
        for (int i = n - 1; i > 0; i--) t[i] = t[2 * i] + t[2 * i + 1]; // @build
    }
    void update(int p, long long v) {
        t[p += n] = v; // @set
        while (p >>= 1) t[p] = t[2 * p] + t[2 * p + 1]; // @up
    }
    long long query(int l, int r) {
        long long sum = 0;
        for (l += n, r += n; l < r; l /= 2, r /= 2) { // @range
            if (l & 1) sum += t[l++]; // l is a right child: its parent covers too much // @left
            if (r & 1) sum += t[--r]; // @right
        }
        return sum; // @sum
    }
};
