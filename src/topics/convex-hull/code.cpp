#include <bits/stdc++.h>
using namespace std;

using Point = pair<long long, long long>;

// > 0 if o -> a -> b turns left, < 0 if right, 0 if the points are on one line.
long long cross(Point o, Point a, Point b) {
    return (a.first - o.first) * (b.second - o.second) - (a.second - o.second) * (b.first - o.first);
}

// Corners of the hull, counter-clockwise from the leftmost point. O(n log n).
vector<Point> convexHull(vector<Point> p) {
    sort(p.begin(), p.end()); // @sort
    p.erase(unique(p.begin(), p.end()), p.end());
    if (p.size() <= 2) return p;
    vector<Point> hull;
    for (int half = 0; half < 2; half++) { // lower half, then upper half // @half
        size_t start = hull.size();
        for (Point q : p) {
            while (hull.size() >= start + 2 && cross(hull.end()[-2], hull.back(), q) <= 0)
                hull.pop_back(); // @pop
            hull.push_back(q); // @push
        }
        hull.pop_back(); // the last point starts the other half // @join
        reverse(p.begin(), p.end());
    }
    return hull; // @end
}
