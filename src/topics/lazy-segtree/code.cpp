#include <bits/stdc++.h>
using namespace std;

// Adds x to a whole range, and sums a whole range. 0-indexed, l and r are included. O(log n) each.
struct LazyTree {
    int n;
    vector<long long> sum, add; // add[v]: promised to every element below v, not passed on yet
    LazyTree(const vector<int> &a) : n(a.size()), sum(4 * n), add(4 * n) { build(1, 0, n - 1, a); }
    void update(int l, int r, long long x) { update(1, 0, n - 1, l, r, x); }
    long long query(int l, int r) { return query(1, 0, n - 1, l, r); }

private:
    void build(int v, int lo, int hi, const vector<int> &a) {
        if (lo == hi) { sum[v] = a[lo]; return; }
        int mid = (lo + hi) / 2;
        build(2 * v, lo, mid, a);
        build(2 * v + 1, mid + 1, hi, a);
        sum[v] = sum[2 * v] + sum[2 * v + 1]; // @build
    }
    void apply(int v, int len, long long x) { sum[v] += x * len, add[v] += x; }
    // Passes the promise on to both children.
    void push(int v, int lo, int mid, int hi) {
        apply(2 * v, mid - lo + 1, add[v]);
        apply(2 * v + 1, hi - mid, add[v]);
        add[v] = 0; // @push
    }
    void update(int v, int lo, int hi, int l, int r, long long x) {
        if (r < lo || hi < l) return;
        if (l <= lo && hi <= r) return apply(v, hi - lo + 1, x); // do not go deeper // @apply
        int mid = (lo + hi) / 2;
        push(v, lo, mid, hi);
        update(2 * v, lo, mid, l, r, x); // @down
        update(2 * v + 1, mid + 1, hi, l, r, x);
        sum[v] = sum[2 * v] + sum[2 * v + 1]; // @pull
    }
    long long query(int v, int lo, int hi, int l, int r) {
        if (r < lo || hi < l) return 0;
        if (l <= lo && hi <= r) return sum[v]; // @take
        int mid = (lo + hi) / 2;
        push(v, lo, mid, hi);
        return query(2 * v, lo, mid, l, r) + query(2 * v + 1, mid + 1, hi, l, r); // @split
    }
};
