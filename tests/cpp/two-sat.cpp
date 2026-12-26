// Compares src/topics/two-sat/code.cpp with brute force on small random inputs.
#include "../../src/topics/two-sat/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    int possible = 0;
    for (int it = 0; it < 20000; it++) {
        int n = rnd(1, 6), m = rnd(0, 14);
        TwoSat sat(n);
        vector<array<int, 4>> clauses(m);
        for (auto &[x, a, y, b] : clauses) {
            x = rnd(0, n - 1), y = rnd(0, n - 1), a = rnd(0, 1), b = rnd(0, 1);
            sat.either(x, a, y, b);
        }
        // Tries every choice of values.
        auto fits = [&](int mask) {
            for (auto [x, a, y, b] : clauses) if ((mask >> x & 1) != a && (mask >> y & 1) != b) return false;
            return true;
        };
        bool any = false;
        for (int mask = 0; mask < 1 << n; mask++) any |= fits(mask);
        vector<bool> value = sat.solve();
        CHECK(any == !value.empty());
        if (!any) continue;
        possible++;
        int mask = 0;
        for (int x = 0; x < n; x++) mask |= value[x] << x;
        CHECK(fits(mask));
    }
    CHECK(possible > 2000 && possible < 18000);
    puts("20000 random formulas against every choice of values");
}
