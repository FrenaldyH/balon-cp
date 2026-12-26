// Compares src/topics/range-2d/code.cpp with brute force on small random inputs.
#include "../../src/topics/range-2d/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 2000; it++) {
        int n = rnd(1, 9), m = rnd(1, 9);
        Fenwick2D t(n, m);
        vector<vector<long long>> a(n + 1, vector<long long>(m + 1));
        for (int step = 0; step < 40; step++) {
            int r1 = rnd(1, n), r2 = rnd(r1, n), c1 = rnd(1, m), c2 = rnd(c1, m);
            if (rnd(0, 1)) {
                int x = rnd(-20, 20);
                t.add(r1, c1, x), a[r1][c1] += x;
            } else {
                long long want = 0;
                for (int i = r1; i <= r2; i++) for (int j = c1; j <= c2; j++) want += a[i][j];
                CHECK(t.sum(r1, c1, r2, c2) == want);
            }
        }
    }
    puts("2000 grids with 40 mixed operations against a plain grid");
}
