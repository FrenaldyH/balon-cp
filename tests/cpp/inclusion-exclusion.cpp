// Compares src/topics/inclusion-exclusion/code.cpp with brute force on small random inputs.
#include "../../src/topics/inclusion-exclusion/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 5000; it++) {
        long long n = rnd(0, 300);
        vector<long long> d(rnd(1, 6));
        for (auto &x : d) x = rnd(1, 40);
        long long want = 0;
        for (int v = 1; v <= n; v++) want += any_of(d.begin(), d.end(), [&](long long x) { return v % x == 0; });
        CHECK(divisibleByAny(n, d) == want);
    }
    // Large and pairwise coprime: a product of all of them would overflow.
    CHECK(divisibleByAny(1000000000, {999999937, 999999929, 999999893, 999999883}) == 4);
    puts("5000 random cases against trial division, and four divisors near 10^9");
}
