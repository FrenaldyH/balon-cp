// Compares src/topics/factorization/code.cpp with brute force on small random inputs.
#include "../../src/topics/factorization/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    const int N = 20000;
    auto spf = smallestFactor(N);
    vector<int> count(N + 1);
    for (int d = 1; d <= N; d++) for (int m = d; m <= N; m += d) count[m]++;
    for (int n = 1; n <= N; n++) {
        long long product = 1, last = 1;
        for (auto [p, e] : factorize(n)) {
            CHECK(p > last && e > 0 && count[p] == 2);
            last = p;
            while (e--) product *= p;
        }
        CHECK(product == n);
        CHECK(divisors(n) == count[n]);
        if (n > 1) CHECK(spf[n] == factorize(n)[0].first);
    }
    CHECK((factorize(1000000007LL * 6) == vector<pair<long long, int>>{{2, 1}, {3, 1}, {1000000007, 1}}));
    puts("every n up to 20000 against counted divisors");
}
