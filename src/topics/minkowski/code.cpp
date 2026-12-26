#include <bits/stdc++.h>
using namespace std;

using Point = pair<long long, long long>;

long long cross(Point a, Point b) { return a.first * b.second - a.second * b.first; }
Point operator+(Point a, Point b) { return {a.first + b.first, a.second + b.second}; }
Point operator-(Point a, Point b) { return {a.first - b.first, a.second - b.second}; }

// All sums of one point of p and one point of q. Both convex and counter-clockwise, at least 3 corners,
// no three on one line. The result has the same form. O(n + m).
vector<Point> minkowski(vector<Point> p, vector<Point> q) {
    for (auto *r : {&p, &q}) {
        rotate(r->begin(), min_element(r->begin(), r->end()), r->end()); // start at the leftmost corner // @start
        r->push_back((*r)[0]); // so that the last side is easy to read
    }
    vector<Point> sum;
    size_t i = 0, j = 0, n = p.size() - 1, m = q.size() - 1;
    while (i < n || j < m) {
        sum.push_back(p[i] + q[j]); // @corner
        long long turn = i == n ? -1 : j == m ? 1 : cross(p[i + 1] - p[i], q[j + 1] - q[j]); // @compare
        if (turn >= 0) i++; // the side of p comes first // @step
        if (turn <= 0) j++; // equal directions: both, and they become one long side
    }
    return sum; // @end
}
