// Compares src/topics/closest-pair/code.cpp with brute force on small random inputs.
#include "../../src/topics/closest-pair/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 20000; it++) {
        int size = it % 3 == 0 ? 4 : it % 3 == 1 ? 60 : 1000000000;
        vector<Point> p(rnd(2, 14));
        for (Point &q : p) q = {rnd(-size, size), rnd(-size, size)};
        long long want = LLONG_MAX;
        for (size_t i = 0; i < p.size(); i++) for (size_t j = 0; j < i; j++) {
            long long dx = p[i].first - p[j].first, dy = p[i].second - p[j].second;
            want = min(want, dx * dx + dy * dy);
        }
        CHECK(closestPair(p) == want);
    }
    vector<Point> line; // everything has the same x, so only the y range keeps this fast
    for (int i = 0; i < 100000; i++) line.push_back({0, 5 * i});
    CHECK(closestPair(line) == 25);
    puts("20000 random point sets against every pair, and 100000 points on one vertical line");
}
