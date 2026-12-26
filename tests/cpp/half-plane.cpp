// Compares src/topics/half-plane/code.cpp with brute force on small random inputs.
#include "../../src/topics/half-plane/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

// Cuts a polygon with one line at a time, the slow way.
vector<Vec> cut(const vector<Vec> &p, const HalfPlane &h) {
    vector<Vec> kept;
    for (size_t i = 0; i < p.size(); i++) {
        Vec a = p[i], b = p[(i + 1) % p.size()];
        Real sa = cross(h.d, a - h.p), sb = cross(h.d, b - h.p);
        if (sa >= -EPS) kept.push_back(a);
        if ((sa > EPS && sb < -EPS) || (sa < -EPS && sb > EPS)) {
            Real t = sa / (sa - sb);
            kept.push_back({a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t});
        }
    }
    return kept;
}
Real area(const vector<Vec> &p) {
    Real s = 0;
    for (size_t i = 0; i < p.size(); i++) s += cross(p[i], p[(i + 1) % p.size()]);
    return s / 2;
}
// Corners where the outline really turns.
int corners(const vector<Vec> &p) {
    vector<Vec> c;
    for (Vec v : p) if (c.empty() || hypotl(v.x - c.back().x, v.y - c.back().y) > 1e-7) c.push_back(v);
    while (c.size() > 1 && hypotl(c[0].x - c.back().x, c[0].y - c.back().y) < 1e-7) c.pop_back();
    int n = c.size(), turns = 0;
    for (int i = 0; i < n; i++) turns += fabsl(cross(c[(i + 1) % n] - c[i], c[(i + 2) % n] - c[(i + 1) % n])) > 1e-7;
    return turns;
}
int main() {
    int empty = 0;
    for (int it = 0; it < 100000; it++) {
        int size = it % 2 ? 4 : 20; // a small grid gives parallel lines and many lines through one point
        vector<HalfPlane> h;
        for (int k = rnd(1, 8); k > 0; k--) {
            int a = rnd(0, size), b = rnd(0, size), c = rnd(0, size), d = rnd(0, size);
            if (a == c && b == d) continue;
            bool middle = (c - a) * (size / 2 - b) - (d - b) * (size / 2 - a) >= 0; // often keep the middle
            if (middle || rnd(0, 3) == 0) h.push_back({{Real(a), Real(b)}, {Real(c), Real(d)}});
            else h.push_back({{Real(c), Real(d)}, {Real(a), Real(b)}});
        }
        vector<Vec> want = {{0, 0}, {Real(size), 0}, {Real(size), Real(size)}, {0, Real(size)}};
        for (auto &l : h) want = cut(want, l);
        auto got = commonArea(h, 0, size);
        CHECK(fabsl(area(got) - area(want)) < 1e-6);
        CHECK((int)got.size() == (area(want) > 1e-6 ? corners(want) : 0));
        empty += got.empty();
    }
    CHECK(empty > 5000 && empty < 80000);
    puts("100000 random sets of half-planes against cutting the box line by line");
}
