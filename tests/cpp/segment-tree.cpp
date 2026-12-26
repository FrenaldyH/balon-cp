// Compares src/topics/segment-tree/code.cpp with brute force on small random inputs.
#include "../../src/topics/segment-tree/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 3000; it++) {
        vector<int> a(rnd(1, 13)); // any length, not only powers of two
        for (int &x : a) x = rnd(-9, 9);
        SegTree t(a);
        for (int k = 0; k < 20; k++) {
            int p = rnd(0, (int)a.size() - 1);
            if (k % 2) t.update(p, a[p] = rnd(-9, 9));
            int l = rnd(0, (int)a.size()), r = rnd(l, (int)a.size());
            CHECK(t.query(l, r) == accumulate(a.begin() + l, a.begin() + r, 0LL));
        }
    }
    puts("3000 random arrays of any length, 20 operations each");
}
