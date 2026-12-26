// Compares src/topics/sieve/code.cpp with brute force on small random inputs.
#include "../../src/topics/sieve/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int n = 0; n <= 400; n++) {
        vector<bool> got = sieve(n);
        CHECK((int)got.size() == n + 1);
        for (int x = 0; x <= n; x++) {
            bool prime = x >= 2;
            for (int d = 2; d < x; d++) if (x % d == 0) prime = false;
            CHECK(got[x] == prime);
        }
    }
    vector<bool> big = sieve(1000000);
    CHECK(count(big.begin(), big.end(), true) == 78498);
    puts("every n up to 400, and 78498 primes below 10^6");
}
