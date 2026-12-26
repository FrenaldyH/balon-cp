// Compares src/topics/segtree-beats/code.cpp with brute force on small random inputs.
#include "../../src/topics/segtree-beats/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 4000; it++) {
        int size = it % 2 ? 4 : 100; // small values give many ties
        vector<long long> a(rnd(1, 20));
        for (long long& x : a) x = rnd(-size, size);
        Beats tree(a);
        for (int q = 0; q < 40; q++) {
            int l = rnd(0, a.size() - 1), r = rnd(l, a.size() - 1);
            if (rnd(0, 1)) {
                long long x = rnd(-size, size);
                tree.chmin(l, r, x);
                for (int i = l; i <= r; i++) a[i] = min(a[i], x);
            }
            l = rnd(0, a.size() - 1), r = rnd(l, a.size() - 1);
            CHECK(tree.sum(l, r) == accumulate(a.begin() + l, a.begin() + r + 1, 0LL));
        }
    }
    int n = 200000;
    vector<long long> big(n);
    for (int i = 0; i < n; i++) big[i] = 1000000000 - i; // all different, the worst start
    Beats tree(big);
    for (int q = 0; q < 200000; q++) {
        int l = rnd(0, n - 1), r = rnd(l, n - 1);
        tree.chmin(l, r, 1000000000 - q);
    }
    tree.chmin(0, n - 1, 5);
    CHECK(tree.sum(0, n - 1) == 5LL * n);
    puts("4000 random arrays against plain loops, and 200000 updates on n = 200000");
}
