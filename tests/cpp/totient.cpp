// Compares src/topics/totient/code.cpp with brute force on small random inputs.
#include "../../src/topics/totient/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    vector<int> table = phiTable(2000);
    for (int n = 1; n <= 2000; n++) {
        int want = 0;
        for (int x = 1; x <= n; x++) want += gcd(x, n) == 1;
        CHECK(phi(n) == want && table[n] == want);
    }
    CHECK(phi(1000000007) == 1000000006);
    CHECK(phi(1000000000000) == 400000000000);
    // Euler's theorem, and its version for any base.
    for (int it = 0; it < 20000; it++) {
        int m = rnd(1, 60), a = rnd(1, 60), e = rnd(6, 40), f = table[m];
        auto power = [&](int k) { int x = 1 % m; while (k--) x = x * a % m; return x; };
        if (gcd(a, m) == 1) CHECK(power(f) == 1 % m);
        CHECK(power(e) == power(e < f ? e : e % f + f));
    }
    puts("all n up to 2000, two big ones, 20000 powers");
}
