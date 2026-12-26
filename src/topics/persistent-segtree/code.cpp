#include <bits/stdc++.h>
using namespace std;

// Point add and range sum over positions 0..size-1, keeping every old version. O(log size) per operation.
struct PersistentTree {
    struct Node {
        int left = 0, right = 0;
        long long sum = 0;
    };
    int size;
    vector<Node> t; // t[0] is the empty tree: its children are 0 as well
    PersistentTree(int size_) : size(size_), t(1) {}

    // Adds x at p in the version with this root. Returns the root of the new version, the old one still works.
    int add(int root, int p, long long x) { return add(root, 0, size - 1, p, x); }
    long long query(int root, int l, int r) const { return query(root, 0, size - 1, l, r); }

    // k-th smallest position (k from 1) among what was added after version `a` up to version `b`.
    int kth(int a, int b, long long k) const {
        int lo = 0, hi = size - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            long long left = t[t[b].left].sum - t[t[a].left].sum;
            if (k <= left) a = t[a].left, b = t[b].left, hi = mid;
            else k -= left, a = t[a].right, b = t[b].right, lo = mid + 1;
        }
        return lo;
    }

private:
    int add(int old, int lo, int hi, int p, long long x) {
        int v = t.size();
        t.push_back(t[old]); // the copy still points to both old children // @copy
        t[v].sum += x;
        if (lo == hi) return v;
        int mid = lo + (hi - lo) / 2;
        // Only the child on the way to p is replaced, the other one is shared.
        int child = p <= mid ? add(t[old].left, lo, mid, p, x) : add(t[old].right, mid + 1, hi, p, x); // @child
        (p <= mid ? t[v].left : t[v].right) = child;
        return v;
    }
    long long query(int v, int lo, int hi, int l, int r) const {
        if (!v || r < lo || hi < l) return 0;
        if (l <= lo && hi <= r) return t[v].sum; // @take
        int mid = lo + (hi - lo) / 2;
        return query(t[v].left, lo, mid, l, r) + query(t[v].right, mid + 1, hi, l, r); // @split
    }
};
