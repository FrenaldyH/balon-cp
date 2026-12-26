#include <bits/stdc++.h>
using namespace std;

using Point = pair<long long, long long>;

long long cross(Point o, Point a, Point b) {
    return (a.first - o.first) * (b.second - o.second) - (a.second - o.second) * (b.first - o.first);
}
long long dist2(Point a, Point b) {
    long long dx = a.first - b.first, dy = a.second - b.second;
    return dx * dx + dy * dy;
}
vector<Point> convexHull(vector<Point> p) { // counter-clockwise, no three corners on one line
    sort(p.begin(), p.end());
    p.erase(unique(p.begin(), p.end()), p.end());
    if (p.size() <= 2) return p;
    vector<Point> hull;
    for (int half = 0; half < 2; half++) {
        size_t start = hull.size();
        for (Point q : p) {
            while (hull.size() >= start + 2 && cross(hull.end()[-2], hull.back(), q) <= 0) hull.pop_back();
            hull.push_back(q);
        }
        hull.pop_back();
        reverse(p.begin(), p.end());
    }
    return hull;
}

// Largest squared distance between two of the points. O(n log n), and O(n) after the hull.
long long farthestPair(const vector<Point> &points) {
    vector<Point> h = convexHull(points); // @hull
    int n = h.size();
    if (n <= 2) return dist2(h[0], h[n - 1]); // @small
    long long best = 0;
    for (int i = 0, j = 1; i < n; i++) {
        int k = (i + 1) % n;
        // The triangle on side i-k grows as long as j gets farther from that side.
        while (cross(h[i], h[k], h[(j + 1) % n]) > cross(h[i], h[k], h[j])) j = (j + 1) % n; // @advance
        best = max({best, dist2(h[i], h[j]), dist2(h[k], h[j])}); // @measure
    }
    return best; // @end
}
