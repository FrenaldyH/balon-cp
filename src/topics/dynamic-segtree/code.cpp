#include <bits/stdc++.h>
using namespace std;

// Point add and range sum over positions 0..size-1, where size may be 10^9.
// A node is created when it is first needed. O(log size) per operation.
struct SparseTree {
    struct Node {
        int left = 0, right = 0; // 0: that child does not exist, so its sum is 0
        long long sum = 0;
    };
    int size;
    vector<Node> t; // t[0] is unused, t[1] is the root
    SparseTree(int size_) : size(size_), t(2) {} // @start

    void add(int p, long long x) {
        int v = 1, lo = 0, hi = size - 1;
        t[1].sum += x; // @root
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            bool right = p > mid;
            int next = right ? t[v].right : t[v].left;
            if (!next) {
                next = t.size();
                (right ? t[v].right : t[v].left) = next;
                t.push_back({}); // @create
            }
            if (right) lo = mid + 1;
            else hi = mid;
            v = next;
            t[v].sum += x; // @down
        }
    }
    long long query(int l, int r) const { return query(1, 0, size - 1, l, r); }

private:
    long long query(int v, int lo, int hi, int l, int r) const {
        if (!v || r < lo || hi < l) return 0; // @empty
        if (l <= lo && hi <= r) return t[v].sum; // @take
        int mid = lo + (hi - lo) / 2;
        return query(t[v].left, lo, mid, l, r) + query(t[v].right, mid + 1, hi, l, r); // @split
    }
};
