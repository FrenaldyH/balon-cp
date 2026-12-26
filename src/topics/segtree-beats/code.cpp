#include <bits/stdc++.h>
using namespace std;

// Range "a[i] = min(a[i], x)" together with range sum. O(log n) amortised per operation.
struct Beats {
    struct Node {
        long long most, second; // largest value, and the largest one strictly below it
        int count;              // how many elements hold `most`
        long long sum;
    };
    int n;
    vector<Node> t;

    static Node join(const Node& a, const Node& b) {
        Node c{max(a.most, b.most), max(a.second, b.second), 0, a.sum + b.sum};
        for (const Node& side : {a, b})
            if (side.most == c.most) c.count += side.count;
            else c.second = max(c.second, side.most);
        return c;
    }
    Beats(const vector<long long>& a) : n(a.size()), t(4 * a.size()) { build(1, 0, n - 1, a); }
    void chmin(int l, int r, long long x) { chmin(1, 0, n - 1, l, r, x); }
    long long sum(int l, int r) { return sum(1, 0, n - 1, l, r); }

private:
    void build(int v, int lo, int hi, const vector<long long>& a) {
        if (lo == hi) return void(t[v] = {a[lo], LLONG_MIN, 1, a[lo]});
        int mid = (lo + hi) / 2;
        build(2 * v, lo, mid, a), build(2 * v + 1, mid + 1, hi, a);
        t[v] = join(t[2 * v], t[2 * v + 1]); // @start
    }
    // Only valid when second < x: then nothing but the largest value changes.
    void lower(int v, long long x) {
        if (t[v].most <= x) return;
        t[v].sum -= (t[v].most - x) * t[v].count;
        t[v].most = x;
    }
    // A child that still has a larger value than its parent missed an update.
    void push(int v) { lower(2 * v, t[v].most), lower(2 * v + 1, t[v].most); }

    void chmin(int v, int lo, int hi, int l, int r, long long x) {
        if (r < lo || hi < l || t[v].most <= x) return; // nothing to change here // @skip
        if (l <= lo && hi <= r && t[v].second < x) return lower(v, x); // @lower
        push(v); // @down
        int mid = (lo + hi) / 2;
        chmin(2 * v, lo, mid, l, r, x), chmin(2 * v + 1, mid + 1, hi, l, r, x);
        t[v] = join(t[2 * v], t[2 * v + 1]); // @join
    }
    long long sum(int v, int lo, int hi, int l, int r) {
        if (r < lo || hi < l) return 0;
        if (l <= lo && hi <= r) return t[v].sum; // @end
        push(v);
        int mid = (lo + hi) / 2;
        return sum(2 * v, lo, mid, l, r) + sum(2 * v + 1, mid + 1, hi, l, r);
    }
};
