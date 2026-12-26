// Compares src/topics/prefix-sum-2d/code.cpp with brute force on small random inputs.
#include "../../src/topics/prefix-sum-2d/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\\n", #ok, __LINE__); exit(1); } } while (0)
vector<int> numbers(int n, int lo, int hi) { vector<int> a(n); for (int &x : a) x = rnd(lo, hi); return a; }

int main() {
    for (int it = 0; it < 2000; it++) {
        int n = rnd(1, 6), m = rnd(1, 6);
        vector<vector<int>> a;
        for (int i = 0; i < n; i++) a.push_back(numbers(m, -9, 9));
        PrefixSum2D p(a);
        for (int r1 = 0; r1 < n; r1++) for (int r2 = r1; r2 < n; r2++)
            for (int c1 = 0; c1 < m; c1++) for (int c2 = c1; c2 < m; c2++) {
                long long want = 0;
                for (int i = r1; i <= r2; i++) for (int j = c1; j <= c2; j++) want += a[i][j];
                CHECK(p.sum(r1, c1, r2, c2) == want);
            }
    }
    CHECK(PrefixSum2D(vector<vector<int>>(300, vector<int>(300, 1000000000))).sum(0, 0, 299, 299) == 90000000000000LL);
    puts("all rectangles of 2000 random grids, and a sum of 9 * 10^13");
}
