#include <bits/stdc++.h>
using namespace std;

using Point = pair<long long, long long>;

// 1 if p is left of a -> b, -1 if right, 0 if on the line.
int side(Point a, Point b, Point p) {
    long long c = (b.first - a.first) * (p.second - a.second) - (b.second - a.second) * (p.first - a.first);
    return (c > 0) - (c < 0);
}

// Do segments ab and cd share at least one point? Ends count.
bool touch(Point a, Point b, Point c, Point d) {
    int c1 = side(a, b, c), d1 = side(a, b, d); // the ends of cd, seen from ab // @first
    int a2 = side(c, d, a), b2 = side(c, d, b); // the ends of ab, seen from cd // @second
    if (c1 == 0 && d1 == 0 && a2 == 0 && b2 == 0) // all on one line: do the ranges overlap?
        return max(min(a, b), min(c, d)) <= min(max(a, b), max(c, d)); // @line
    return c1 * d1 <= 0 && a2 * b2 <= 0; // each segment separates the ends of the other // @cross
}
