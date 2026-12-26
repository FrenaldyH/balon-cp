// Compares src/topics/mobius/code.cpp with brute force on small random inputs.
#include "../../src/topics/mobius/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    const int N = 300;
    vector<int> mu = mobius(N);
    vector<long long> upTo(N + 1);
    for (int i = 1; i <= N; i++) {
        upTo[i] = upTo[i - 1] + mu[i];
        int sum = 0;
        for (int d = 1; d <= i; d++)
            if (i % d == 0) sum += mu[d];
        CHECK(sum == (i == 1)); // this property defines mu
    }
    vector<vector<int>> pairs(N + 1, vector<int>(N + 1)); // two-dimensional prefix sums of "gcd is 1"
    for (int x = 1; x <= N; x++)
        for (int y = 1; y <= N; y++) {
            pairs[x][y] = pairs[x - 1][y] + pairs[x][y - 1] - pairs[x - 1][y - 1] + (gcd(x, y) == 1);
            CHECK(coprimePairs(x, y, upTo) == pairs[x][y]);
        }
    for (int it = 0; it < 3000; it++) {
        vector<int> a(rnd(1, 20));
        for (int& x : a) x = rnd(1, it % 2 ? 12 : 200);
        long long slow = 0;
        for (size_t i = 0; i < a.size(); i++)
            for (size_t j = 0; j < i; j++) slow += gcd(a[i], a[j]) == 1;
        CHECK(coprimeAmong(a) == slow);
    }
    CHECK(mobius(0).size() == 1 && mobius(1)[1] == 1);
    puts("all n, m up to 300 and 3000 random lists against the gcd of every pair");
}
