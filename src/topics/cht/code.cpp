#include <bits/stdc++.h>
using namespace std;

struct Line {
    long long m, b;
    long long at(long long x) const { return m * x + b; }
};

// Lower envelope: which of the lines m*x + b is the lowest at x? Build O(n log n), query O(log n).
struct Envelope {
    vector<Line> hull; // from steep to flat
    // With slopes a.m > b.m > c.m: c already beats a before b does, so b is never the lowest alone.
    static bool useless(Line a, Line b, Line c) {
        return (__int128)(c.b - a.b) * (a.m - b.m) <= (__int128)(b.b - a.b) * (a.m - c.m);
    }
    Envelope(vector<Line> lines) {
        sort(lines.begin(), lines.end(), [](Line p, Line q) { return p.m != q.m ? p.m > q.m : p.b < q.b; }); // @sort
        for (Line l : lines) {
            if (!hull.empty() && hull.back().m == l.m) continue; // same slope, higher start // @same
            while (hull.size() >= 2 && useless(hull.end()[-2], hull.back(), l)) hull.pop_back(); // @pop
            hull.push_back(l); // @push
        }
    }
    long long query(long long x) const {
        int lo = 0, hi = hull.size() - 1;
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (hull[mid].at(x) >= hull[mid + 1].at(x)) lo = mid + 1; // @compare
            else hi = mid;
        }
        return hull[lo].at(x); // @end
    }
};

// Li Chao tree: lines in any order, mixed with queries. x in 0..n-1, each operation O(log n).
struct LiChao {
    int n;
    vector<Line> best;
    LiChao(int size) : n(size), best(4 * size, {0, LLONG_MAX}) {}
    void add(Line l) {
        for (int v = 1, lo = 0, hi = n - 1;;) {
            int mid = (lo + hi) / 2;
            bool left = l.at(lo) < best[v].at(lo), middle = l.at(mid) < best[v].at(mid);
            if (middle) swap(l, best[v]); // the winner in the middle stays, the loser may still win on one side
            if (lo == hi) return;
            if (left != middle) hi = mid, v = 2 * v;
            else lo = mid + 1, v = 2 * v + 1;
        }
    }
    long long query(int x) const {
        long long low = LLONG_MAX;
        for (int v = 1, lo = 0, hi = n - 1;;) {
            low = min(low, best[v].at(x));
            if (lo == hi) return low;
            int mid = (lo + hi) / 2;
            if (x <= mid) hi = mid, v = 2 * v;
            else lo = mid + 1, v = 2 * v + 1;
        }
    }
};
