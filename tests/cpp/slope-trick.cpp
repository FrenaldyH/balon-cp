// Compares src/topics/slope-trick/code.cpp with brute force on small random inputs.
#include "../../src/topics/slope-trick/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

// DP over every possible last value.
long long slow(const vector<long long>& a, int top) {
    vector<long long> f(top + 1, 0);
    for (long long x : a) {
        long long low = LLONG_MAX;
        for (int y = 0; y <= top; y++) low = min(low, f[y]), f[y] = low + llabs(x - y);
    }
    return *min_element(f.begin(), f.end());
}

int main() {
    for (int it = 0; it < 20000; it++) {
        int top = it % 2 ? 4 : 30;
        vector<long long> a(rnd(1, 12));
        for (long long& x : a) x = rnd(0, top);
        auto [cost, b] = makeSorted(a);
        CHECK(cost == slow(a, top));
        long long paid = 0;
        for (size_t i = 0; i < a.size(); i++) paid += llabs(a[i] - b[i]);
        CHECK(paid == cost && is_sorted(b.begin(), b.end()));
    }
    vector<long long> big(200000);
    for (size_t i = 0; i < big.size(); i++) big[i] = i < 100000 ? 1000000000 : 0;
    CHECK(makeSorted(big).first == 100000000000000);
    CHECK(makeSorted({}).first == 0);
    puts("20000 random arrays against a DP over all values, and the array really costs that much");
}
