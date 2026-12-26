// Compares src/topics/meet-in-the-middle/code.cpp with brute force on small random inputs.
#include "../../src/topics/meet-in-the-middle/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 5000; it++) {
        int n = rnd(0, 11), x = rnd(-10, 30);
        vector<int> a(n);
        for (int &v : a) v = rnd(-5, 10);
        long long want = 0;
        for (int set = 0; set < 1 << n; set++) {
            int s = 0;
            for (int i = 0; i < n; i++) if (set >> i & 1) s += a[i];
            want += s == x;
        }
        CHECK(countSubsets(a, x) == want);
    }
    puts("5000 random arrays against all subsets");
}
