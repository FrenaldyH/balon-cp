#include <bits/stdc++.h>
using namespace std;

using Point = complex<long double>;
struct Circle { Point c; long double r; };
const long double EPS = 1e-9;

bool inside(const Circle &o, Point p) { return abs(p - o.c) <= o.r + EPS; }
Circle through(Point a, Point b) { return {(a + b) / 2.0L, abs(a - b) / 2}; }
// Three points that are not on one line.
Circle through(Point a, Point b, Point c) {
    b -= a, c -= a;
    long double d = 2 * imag(conj(b) * c);
    Point m = (c * norm(b) - b * norm(c)) * Point(0, -1) / d;
    return {a + m, abs(m)};
}

// Smallest circle around all points. O(n) expected, thanks to the shuffle.
Circle minCircle(vector<Point> p) {
    static mt19937 rng(chrono::steady_clock::now().time_since_epoch().count());
    shuffle(p.begin(), p.end(), rng); // @shuffle
    Circle o{p[0], 0};
    for (size_t i = 1; i < p.size(); i++) {
        if (inside(o, p[i])) continue; // @check
        o = {p[i], 0}; // p[i] is on the edge // @one
        for (size_t j = 0; j < i; j++) {
            if (inside(o, p[j])) continue;
            o = through(p[i], p[j]); // p[i] and p[j] are on the edge // @two
            for (size_t k = 0; k < j; k++)
                if (!inside(o, p[k])) o = through(p[i], p[j], p[k]); // @three
        }
    }
    return o; // @end
}
