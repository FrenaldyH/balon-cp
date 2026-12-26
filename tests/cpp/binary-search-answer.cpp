// Compares src/topics/binary-search-answer/code.cpp with brute force on small random inputs.
#include "../../src/topics/binary-search-answer/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\\n", #ok, __LINE__); exit(1); } } while (0)
vector<int> numbers(int n, int lo, int hi) { vector<int> a(n); for (int &x : a) x = rnd(lo, hi); return a; }

int main() {
    for (int it = 0; it < 20000; it++) {
        int n = rnd(1, 10), k = rnd(1, 11);
        vector<int> a = numbers(n, 1, 12);
        // Every way to cut: bit i cuts after element i.
        long long want = LLONG_MAX;
        for (int cut = 0; cut < 1 << (n - 1); cut++) {
            if (__builtin_popcount(cut) + 1 > k) continue;
            long long sum = 0, worst = 0;
            for (int i = 0; i < n; i++) {
                sum += a[i];
                worst = max(worst, sum);
                if (cut >> i & 1) sum = 0;
            }
            want = min(want, worst);
        }
        CHECK(smallestLimit(a, k) == want);
    }
    CHECK(smallestLimit(vector<int>(200000, 1000000000), 1) == 200000000000000LL);
    CHECK(smallestLimit(vector<int>(200000, 1000000000), 100000) == 2000000000LL);
    puts("20000 random arrays against every way to cut them");
}
