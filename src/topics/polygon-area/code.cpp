#include <bits/stdc++.h>
using namespace std;

using Point = pair<long long, long long>;

long long cross(Point o, Point a, Point b) {
    return (a.first - o.first) * (b.second - o.second) - (a.second - o.second) * (b.first - o.first);
}

// Twice the area. Positive when the corners go counter-clockwise, negative when clockwise.
long long twiceArea(const vector<Point> &p) {
    long long sum = 0;
    for (size_t i = 1; i + 1 < p.size(); i++) sum += cross(p[0], p[i], p[i + 1]); // @triangle
    return sum; // @area
}

// Points with whole coordinates on the sides, corners included.
long long onBoundary(const vector<Point> &p) {
    long long count = 0;
    for (size_t i = 0; i < p.size(); i++) {
        Point a = p[i], b = p[(i + 1) % p.size()];
        count += gcd(abs(a.first - b.first), abs(a.second - b.second)); // @side
    }
    return count;
}

// Points with whole coordinates strictly inside. Pick: area = inside + boundary / 2 - 1.
long long inside(const vector<Point> &p) {
    return (abs(twiceArea(p)) - onBoundary(p) + 2) / 2; // @pick
}
