// Compares src/topics/convex-hull/code.cpp with brute force on small random inputs.
#include "../../src/topics/convex-hull/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

// A point is a corner when no segment and no triangle of the other points covers it.
bool covered(const vector<Point> &p, Point q) {
    for (Point a : p) for (Point b : p) {
        if (a == q || b == q) continue;
        long long dot = (a.first - q.first) * (b.first - q.first) + (a.second - q.second) * (b.second - q.second);
        if (cross(a, b, q) == 0 && dot < 0) return true;
        for (Point c : p) {
            if (c == q || cross(a, b, c) <= 0) continue;
            if (cross(a, b, q) >= 0 && cross(b, c, q) >= 0 && cross(c, a, q) >= 0) return true;
        }
    }
    return false;
}
int main() {
    CHECK(convexHull({}).empty());
    for (int it = 0; it < 4000; it++) {
        int size = it % 2 ? 3 : 12; // a small area makes points repeat and line up
        vector<Point> p(rnd(1, 11));
        for (Point &q : p) q = {rnd(-size, size), rnd(-size, size)};
        vector<Point> h = convexHull(p);
        set<Point> want, uniq(p.begin(), p.end());
        for (Point q : uniq) if (!covered(p, q)) want.insert(q);
        CHECK(set<Point>(h.begin(), h.end()) == want && h.size() == want.size());
        CHECK(h[0] == *min_element(p.begin(), p.end()));
        int n = h.size();
        for (int i = 0; n > 2 && i < n; i++) CHECK(cross(h[i], h[(i + 1) % n], h[(i + 2) % n]) > 0);
    }
    long long M = 1000000000; // the largest coordinates the page promises
    CHECK(convexHull({{-M, -M}, {M, -M}, {M, M}, {-M, M}, {0, 0}}).size() == 4);
    puts("4000 random point sets, and coordinates up to 10^9");
}
