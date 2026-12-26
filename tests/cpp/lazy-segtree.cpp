// Compares src/topics/lazy-segtree/code.cpp with brute force on small random inputs.
#include "../../src/topics/lazy-segtree/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 3000; it++) {
        int n = rnd(1, 20);
        vector<int> a(n);
        for (int &x : a) x = rnd(-50, 50);
        LazyTree t(a);
        vector<long long> b(a.begin(), a.end());
        for (int step = 0; step < 40; step++) {
            int l = rnd(0, n - 1), r = rnd(l, n - 1);
            if (rnd(0, 1)) {
                int x = rnd(-30, 30);
                t.update(l, r, x);
                for (int i = l; i <= r; i++) b[i] += x;
            } else CHECK(t.query(l, r) == accumulate(b.begin() + l, b.begin() + r + 1, 0LL));
        }
    }
    puts("3000 arrays with 40 mixed operations against a plain array");
}
