// Compares src/topics/segment-intersection/code.cpp with brute force on small random inputs.
#include "../../src/topics/segment-intersection/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

// Exact answer with fractions: is there a point a + t(b-a) = c + u(d-c) with t and u in 0..1?
bool slow(Point a, Point b, Point c, Point d) {
    auto on = [](Point p, Point q, Point r) { // r on pq, by the sum of lengths squared
        long long x = (q.first - p.first) * (r.second - p.second) - (q.second - p.second) * (r.first - p.first);
        long long dot = (p.first - r.first) * (q.first - r.first) + (p.second - r.second) * (q.second - r.second);
        return x == 0 && dot <= 0;
    };
    if (on(a, b, c) || on(a, b, d) || on(c, d, a) || on(c, d, b)) return true;
    long long rx = b.first - a.first, ry = b.second - a.second, sx = d.first - c.first, sy = d.second - c.second;
    long long det = rx * sy - ry * sx, wx = c.first - a.first, wy = c.second - a.second;
    if (det == 0) return false;
    double t = double(wx * sy - wy * sx) / det, u = double(wx * ry - wy * rx) / det;
    return t > 0 && t < 1 && u > 0 && u < 1;
}
int main() {
    for (int it = 0; it < 200000; it++) {
        int size = it % 2 ? 3 : 20; // a small area gives points, shared ends and one-line cases
        Point p[4];
        for (Point &q : p) q = {rnd(0, size), rnd(0, size)};
        CHECK(touch(p[0], p[1], p[2], p[3]) == slow(p[0], p[1], p[2], p[3]));
        CHECK(touch(p[0], p[1], p[2], p[3]) == touch(p[3], p[2], p[0], p[1]));
    }
    long long M = 1000000000;
    CHECK(touch({-M, -M}, {M, M}, {-M, M}, {M, -M}) && !touch({-M, -M}, {M, M}, {M, M - 1}, {M, -M}));
    puts("200000 random pairs of segments, also without length, and coordinates up to 10^9");
}
