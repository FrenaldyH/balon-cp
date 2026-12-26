// Compares src/topics/crt/code.cpp with brute force on small random inputs.
#include "../../src/topics/crt/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    int clashes = 0;
    for (int m = 1; m <= 15; m++) for (int n = 1; n <= 15; n++) for (int r = 0; r < m; r++) for (int s = 0; s < n; s++) {
        int want = -1;
        for (int x = m * n - 1; x >= 0; x--) if (x % m == r && x % n == s) want = x;
        Rule both = join({r, m}, {s, n});
        clashes += want < 0;
        CHECK(want < 0 ? both.m == 0 : both.r == want && both.m == lcm(m, n));
    }
    CHECK(clashes > 0);
    Rule big = join({999999000, 1000000007}, {5, 998244353});
    CHECK(big.r % 1000000007 == 999999000 && big.r % 998244353 == 5);
    puts("all pairs of rules with moduli up to 15");
}
