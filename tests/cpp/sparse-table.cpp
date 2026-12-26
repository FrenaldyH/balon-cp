// Compares src/topics/sparse-table/code.cpp with brute force on small random inputs.
#include "../../src/topics/sparse-table/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 3000; it++) {
        int n = rnd(1, 20);
        vector<int> a(n);
        for (int &x : a) x = rnd(-50, 50);
        SparseTable s(a);
        for (int l = 0; l < n; l++) for (int r = l; r < n; r++)
            CHECK(s.query(l, r) == *min_element(a.begin() + l, a.begin() + r + 1));
    }
    puts("3000 random arrays, every range");
}
