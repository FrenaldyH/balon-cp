// Compares src/topics/aliens/code.cpp with brute force on small random inputs.
#include "../../src/topics/aliens/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

// Plain DP that remembers the number of segments.
long long slow(const vector<long long>& a, int k) {
    vector<long long> closed(k + 1, 0), open(k + 1, LLONG_MIN / 2);
    for (long long x : a)
        for (int j = k; j >= 1; j--) {
            open[j] = max(open[j], closed[j - 1]) + x;
            closed[j] = max(closed[j], open[j]);
        }
    return *max_element(closed.begin(), closed.end());
}

int main() {
    for (int it = 0; it < 20000; it++) {
        int size = it % 3 == 0 ? 2 : 50; // small numbers give many ties
        vector<long long> a(rnd(1, 14));
        for (long long& x : a) x = rnd(-size, size);
        int k = rnd(1, 8);
        CHECK(maxTotal(a, k) == slow(a, k));
    }
    vector<long long> big(200000);
    for (size_t i = 0; i < big.size(); i++) big[i] = i % 2 ? -1000000000 : 1000000000;
    CHECK(maxTotal(big, 3) == 3000000000 && maxTotal(big, 200000) == 100000000000000);
    puts("20000 random arrays against the DP with a counter, many ties, and n = 200000");
}
