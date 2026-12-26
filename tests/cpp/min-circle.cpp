// Compares src/topics/min-circle/code.cpp with brute force on small random inputs.
#include "../../src/topics/min-circle/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 20000; it++) {
        vector<Point> p(rnd(1, 7));
        int size = it % 2 ? 4 : 1000; // small grids give equal points and points on one line
        for (Point &q : p) q = Point(rnd(0, size), rnd(0, size));
        // The answer is held by one, two or three of the points.
        auto fits = [&](const Circle &o) { return all_of(p.begin(), p.end(), [&](Point q) { return abs(q - o.c) <= o.r + 1e-7L; }); };
        long double best = fits({p[0], 0}) ? 0 : 1e18L;
        for (Point a : p)
            for (Point b : p) {
                if (Circle o = through(a, b); fits(o)) best = min(best, o.r);
                for (Point c : p)
                    if (imag(conj(b - a) * (c - a)) != 0)
                        if (Circle o = through(a, b, c); fits(o)) best = min(best, o.r);
            }
        Circle got = minCircle(p);
        CHECK(fits(got) && abs(got.r - best) < 1e-6L);
    }
    vector<Point> many;
    for (int i = 0; i < 100000; i++) many.push_back(Point(i, 0)); // sorted, so it needs the shuffle
    CHECK(abs(minCircle(many).r - 49999.5L) < 1e-6L);
    puts("20000 random sets, one line with 10^5 points");
}
