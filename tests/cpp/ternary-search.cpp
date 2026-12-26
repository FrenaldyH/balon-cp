// Compares src/topics/ternary-search/code.cpp with brute force on small random inputs.
#include "../../src/topics/ternary-search/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 20000; it++) {
        // Sum of distances: convex, possibly flat at the bottom.
        vector<int> h(rnd(1, 6));
        for (int &x : h) x = rnd(0, 40);
        auto f = [&](long long x) {
            long long s = 0;
            for (int p : h) s += abs(p - x);
            return s;
        };
        int lo = rnd(-5, 45), hi = lo + rnd(0, 40);
        long long best = LLONG_MAX;
        for (int x = lo; x <= hi; x++) best = min(best, f(x));
        CHECK(lowest(lo, hi, f) == best);
    }
    puts("20000 random convex functions against every point");
}
