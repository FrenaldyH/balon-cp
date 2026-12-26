// Compares src/topics/lis/code.cpp with brute force on small random inputs.
#include "../../src/topics/lis/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 10000; it++) {
        vector<int> a(rnd(0, 10));
        for (int &x : a) x = rnd(0, 8);
        int n = a.size(), best = 0;
        for (int set = 0; set < 1 << n; set++) {
            int last = -1, len = 0;
            bool ok = true;
            for (int i = 0; i < n; i++) if (set >> i & 1) ok = ok && a[i] > last, last = a[i], len++;
            if (ok) best = max(best, len);
        }
        CHECK(lis(a) == best);
    }
    puts("10000 random arrays against all subsequences");
}
