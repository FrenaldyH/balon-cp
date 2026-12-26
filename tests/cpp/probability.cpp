// Compares src/topics/probability/code.cpp with brute force on small random inputs.
#include "../../src/topics/probability/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 3000; it++) {
        int n = rnd(0, 9);
        vector<double> p(n), want(n + 1);
        for (double &q : p) q = rnd(0, 10) / 10.0;
        for (int set = 0; set < 1 << n; set++) {
            double chance = 1;
            for (int i = 0; i < n; i++) chance *= set >> i & 1 ? p[i] : 1 - p[i];
            want[__builtin_popcount(set)] += chance;
        }
        auto got = headCount(p);
        CHECK((int)got.size() == n + 1);
        for (int j = 0; j <= n; j++) CHECK(fabs(got[j] - want[j]) < 1e-9);
        CHECK(fabs(expected(got) - accumulate(p.begin(), p.end(), 0.0)) < 1e-9);
    }
    puts("3000 random sets of coins against every outcome");
}
