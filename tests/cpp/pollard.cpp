// Compares src/topics/pollard/code.cpp with brute force on small random inputs.
#include "../../src/topics/pollard/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    const int N = 200000;
    vector<int> low(N + 1, 0); // smallest prime factor
    for (int i = 2; i <= N; i++)
        if (!low[i])
            for (int j = i; j <= N; j += i)
                if (!low[j]) low[j] = i;
    CHECK(!isPrime(0) && !isPrime(1));
    for (int n = 2; n <= N; n++) {
        CHECK(isPrime(n) == (low[n] == n));
        vector<ull> primes, expected;
        factor(n, primes);
        for (int m = n; m > 1; m /= low[m]) expected.push_back(low[m]);
        sort(primes.begin(), primes.end());
        CHECK(primes == expected);
    }
    // Numbers that fool single bases, and large ones
    for (ull n : {2047ULL, 3215031751ULL, 3825123056546413051ULL, 341550071728321ULL, 561ULL}) CHECK(!isPrime(n));
    for (ull n : {1000000007ULL, 999999999999999989ULL, 18446744073709551557ULL}) CHECK(isPrime(n));
    vector<ull> big;
    factor(999999937ULL * 1000000007ULL, big);
    sort(big.begin(), big.end());
    CHECK((big == vector<ull>{999999937, 1000000007}));
    for (int it = 0; it < 30; it++) {
        ull n = ((ull)rng() << 32 | rng()) >> rnd(1, 20), product = 1;
        vector<ull> primes;
        factor(n, primes);
        for (ull p : primes) {
            CHECK(isPrime(p));
            product *= p;
        }
        CHECK(product == n);
    }
    puts("every n up to 200000 against a sieve, numbers that fool single bases, and 30 random 64-bit numbers");
}
