// Compares src/topics/calipers/code.cpp with brute force on small random inputs.
#include "../../src/topics/calipers/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 30000; it++) {
        int size = it % 3 == 0 ? 2 : it % 3 == 1 ? 10 : 1000; // small ones give single points, lines and parallel sides
        vector<Point> p(rnd(1, 14));
        for (Point &q : p) q = {rnd(-size, size), rnd(-size, size)};
        long long want = 0;
        for (Point a : p) for (Point b : p) want = max(want, dist2(a, b));
        CHECK(farthestPair(p) == want);
    }
    for (int n = 3; n <= 60; n++) { // round shapes, where the farthest corner changes at every side
        vector<Point> p;
        for (int i = 0; i < n; i++) p.push_back({llround(1000000 * cos(2 * M_PI * i / n)), llround(700000 * sin(2 * M_PI * i / n))});
        long long want = 0;
        for (Point a : p) for (Point b : p) want = max(want, dist2(a, b));
        CHECK(farthestPair(p) == want);
    }
    puts("30000 random point sets and 58 round shapes against every pair");
}
