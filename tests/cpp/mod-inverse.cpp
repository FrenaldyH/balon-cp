// Compares src/topics/mod-inverse/code.cpp with brute force on small random inputs.
#include "../../src/topics/mod-inverse/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int p : {2, 3, 5, 7, 11, 13, 101, 997, 1000000007}) {
        int n = min(p - 1, 2000);
        auto inv = inverses(n, p);
        for (int i = 1; i <= n; i++) CHECK(inv[i] > 0 && inv[i] < p && inv[i] * i % p == 1);
    }
    for (int m = 2; m <= 200; m++) for (int a = 0; a <= 250; a++) {
        long long x = inverse(a, m);
        if (std::gcd(a, m) == 1) CHECK(x >= 0 && x < m && a * x % m == 1);
        else CHECK(x == -1);
    }
    puts("tables for 9 primes, and single inverses for every modulus up to 200");
}
