// Compares src/topics/fenwick/code.cpp with brute force on small random inputs.
#include "../../src/topics/fenwick/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 2000; it++) {
        int n = rnd(1, 40);
        Fenwick f(n);
        vector<long long> a(n + 1);
        for (int k = 0; k < 40; k++) {
            int p = rnd(1, n), x = rnd(-1000000000, 1000000000);
            a[p] += x, f.add(p, x);
            int q = rnd(0, n);
            CHECK(f.sum(q) == accumulate(a.begin(), a.begin() + q + 1, 0LL));
        }
    }
    puts("2000 random arrays with 40 updates and queries each");
}
