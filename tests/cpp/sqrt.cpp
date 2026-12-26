// Compares src/topics/sqrt/code.cpp with brute force on small random inputs.
#include "../../src/topics/sqrt/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 3000; it++) {
        int n = rnd(1, 40);
        vector<int> a(n);
        for (int &x : a) x = rnd(-50, 50);
        Blocks t(a);
        for (int step = 0; step < 40; step++) {
            int l = rnd(0, n - 1), r = rnd(l, n - 1);
            if (rnd(0, 1)) t.update(l, a[l] = rnd(-50, 50));
            else CHECK(t.query(l, r) == accumulate(a.begin() + l, a.begin() + r + 1, 0LL));
        }
    }
    puts("3000 arrays with 40 mixed operations against a plain array");
}
