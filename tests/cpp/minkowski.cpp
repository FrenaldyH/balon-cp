// Compares src/topics/minkowski/code.cpp with brute force on small random inputs.
#include "../../src/topics/minkowski/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

long long turn(Point o, Point a, Point b) { return cross(a - o, b - o); }
vector<Point> hull(vector<Point> p) {
    sort(p.begin(), p.end());
    p.erase(unique(p.begin(), p.end()), p.end());
    vector<Point> h;
    for (int half = 0; p.size() > 2 && half < 2; half++) {
        size_t start = h.size();
        for (Point q : p) {
            while (h.size() >= start + 2 && turn(h.end()[-2], h.back(), q) <= 0) h.pop_back();
            h.push_back(q);
        }
        h.pop_back();
        reverse(p.begin(), p.end());
    }
    return h;
}
int main() {
    int tested = 0;
    for (int it = 0; it < 40000; it++) {
        int size = it % 2 ? 2 : 50; // small shapes have many parallel sides
        vector<Point> shape[2];
        for (auto &s : shape) {
            for (int k = rnd(3, 10); k > 0; k--) s.push_back({rnd(-size, size), rnd(-size, size)});
            s = hull(s);
        }
        if (shape[0].size() < 3 || shape[1].size() < 3) continue;
        vector<Point> all;
        for (Point a : shape[0]) for (Point b : shape[1]) all.push_back(a + b);
        for (auto &s : shape) rotate(s.begin(), s.begin() + rnd(0, s.size() - 1), s.end()); // any first corner
        CHECK(minkowski(shape[0], shape[1]) == hull(all));
        tested++;
    }
    CHECK(tested > 25000);
    puts("over 25000 random pairs of convex shapes against the hull of all sums");
}
