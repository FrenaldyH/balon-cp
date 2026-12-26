// Compares src/topics/polygon-area/code.cpp with brute force on small random inputs.
#include "../../src/topics/polygon-area/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

// 1 inside, 0 on a side, -1 outside: counts sides hit by a ray to the right.
int locate(const vector<Point> &p, Point q) {
    bool in = false;
    for (size_t i = 0; i < p.size(); i++) {
        Point a = p[i], b = p[(i + 1) % p.size()];
        if (cross(a, b, q) == 0 && min(a, b) <= q && q <= max(a, b)) return 0;
        if (a.second > b.second) swap(a, b);
        if (a.second <= q.second && q.second < b.second && cross(a, b, q) > 0) in = !in;
    }
    return in ? 1 : -1;
}
int main() {
    for (int it = 0; it < 3000; it++) {
        // Going right along the lower points and back along the upper ones never crosses itself.
        vector<int> low(rnd(2, 8)), high(low.size());
        vector<Point> p;
        for (size_t x = 0; x < low.size(); x++) low[x] = rnd(0, 8), high[x] = low[x] + rnd(1, 8), p.push_back({2 * x, low[x]});
        for (size_t x = low.size(); x-- > 0;) p.push_back({2 * x, high[x]});
        rotate(p.begin(), p.begin() + rnd(0, p.size() - 1), p.end());
        long long strips = 0, in = 0, edge = 0;
        for (size_t x = 0; x + 1 < low.size(); x++) strips += 2 * (high[x] - low[x] + high[x + 1] - low[x + 1]);
        for (int x = 0; x <= 14; x++) for (int y = 0; y <= 16; y++) in += locate(p, {x, y}) == 1, edge += locate(p, {x, y}) == 0;
        CHECK(twiceArea(p) == strips && onBoundary(p) == edge && inside(p) == in);
        reverse(p.begin(), p.end());
        CHECK(twiceArea(p) == -strips && inside(p) == in);
    }
    long long M = 1000000000;
    CHECK(twiceArea({{-M, -M}, {M, -M}, {M, M}, {-M, M}}) == 8 * M * M);
    puts("3000 random polygons against strips and counting every point");
}
