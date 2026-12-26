// Compares src/topics/point-in-polygon/code.cpp with brute force on small random inputs.
#include "../../src/topics/point-in-polygon/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

// Winding: the angles to all corners add up to a full turn only for a point inside.
int byAngles(const vector<Point> &p, Point q) {
    double turn = 0;
    for (size_t i = 0; i < p.size(); i++) {
        Point a = p[i], b = p[(i + 1) % p.size()];
        long long ax = a.first - q.first, ay = a.second - q.second, bx = b.first - q.first, by = b.second - q.second;
        long long c = ax * by - ay * bx, dot = ax * bx + ay * by;
        if (c == 0 && dot <= 0) return 0;
        turn += atan2(c, dot);
    }
    return fabs(turn) > 1 ? 1 : -1;
}
int main() {
    int convex = 0;
    for (int it = 0; it < 6000; it++) {
        // Corners in order of angle around the middle never cross, when no two share an angle.
        map<double, Point> corners;
        for (int k = rnd(3, 9); k > 0; k--) {
            int x = rnd(-6, 6), y = rnd(-6, 6);
            if (x || y) corners[atan2(y, x)] = {x, y};
        }
        vector<Point> p;
        double before = corners.empty() ? 0 : corners.rbegin()->first - 2 * M_PI, gap = 0;
        for (auto [angle, q] : corners) gap = max(gap, angle - before), before = angle, p.push_back(q);
        if (p.size() < 3 || gap > M_PI - 1e-9) continue; // the middle must be strictly inside
        bool bulges = true;
        for (size_t i = 0, n = p.size(); i < n; i++) bulges &= cross(p[i], p[(i + 1) % n], p[(i + 2) % n]) > 0;
        convex += bulges;
        for (int x = -8; x <= 8; x++) for (int y = -8; y <= 8; y++) {
            int want = byAngles(p, {x, y});
            CHECK(locate(p, {x, y}) == want);
            if (bulges) CHECK(locateConvex(p, {x, y}) == want);
        }
        reverse(p.begin(), p.end());
        CHECK(locate(p, {1, 2}) == byAngles(p, {1, 2}));
    }
    CHECK(convex > 300);
    puts("6000 random polygons, 289 points each, against the sum of angles");
}
