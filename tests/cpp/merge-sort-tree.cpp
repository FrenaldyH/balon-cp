// Compares src/topics/merge-sort-tree/code.cpp with brute force on small random inputs.
#include "../../src/topics/merge-sort-tree/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 3000; it++) {
        int n = rnd(1, 20);
        vector<int> a(n);
        for (int &x : a) x = rnd(0, 15);
        MergeSortTree t(a);
        for (int l = 0; l <= n; l++) for (int r = l; r <= n; r++) {
            int x = rnd(-1, 17);
            CHECK(t.below(l, r, x) == count_if(a.begin() + l, a.begin() + r, [&](int v) { return v < x; }));
        }
    }
    puts("3000 random arrays, every range");
}
