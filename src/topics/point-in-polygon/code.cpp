#include <bits/stdc++.h>
using namespace std;

using Point = pair<long long, long long>;

long long cross(Point o, Point a, Point b) {
    return (a.first - o.first) * (b.second - o.second) - (a.second - o.second) * (b.first - o.first);
}

// 1 inside, 0 on a side, -1 outside. Any polygon whose sides do not cross. O(n).
int locate(const vector<Point> &p, Point q) {
    bool in = false; // @start
    for (size_t i = 0; i < p.size(); i++) {
        Point a = p[i], b = p[(i + 1) % p.size()];
        if (cross(a, b, q) == 0 && min(a, b) <= q && q <= max(a, b)) return 0; // @edge
        if (a.second > b.second) swap(a, b); // a is the lower end
        bool level = a.second <= q.second && q.second < b.second; // the upper end does not count // @level
        if (level && cross(a, b, q) > 0) in = !in; // the side is to the right of q // @flip
    }
    return in ? 1 : -1; // @end
}

// The same for a convex polygon: corners counter-clockwise, no three on one line. O(log n).
int locateConvex(const vector<Point> &p, Point q) {
    int n = p.size(), lo = 1, hi = n - 1;
    if (cross(p[0], p[1], q) < 0 || cross(p[0], p[n - 1], q) > 0) return -1;
    while (hi - lo > 1) { // which triangle p[0], p[lo], p[lo + 1] of the fan?
        int mid = (lo + hi) / 2;
        if (cross(p[0], p[mid], q) >= 0) lo = mid;
        else hi = mid;
    }
    long long out = cross(p[lo], p[lo + 1], q);
    if (out < 0) return -1;
    bool first = lo == 1 && cross(p[0], p[1], q) == 0, last = lo == n - 2 && cross(p[0], p[n - 1], q) == 0;
    return out == 0 || first || last ? 0 : 1;
}
