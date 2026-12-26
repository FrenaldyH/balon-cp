// Compares src/topics/knapsack/code.cpp with brute force on small random inputs.
#include "../../src/topics/knapsack/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 10000; it++) {
        int n = rnd(0, 8), W = rnd(0, 20);
        vector<int> w(n), v(n);
        for (int i = 0; i < n; i++) w[i] = rnd(1, 22), v[i] = rnd(0, 30);
        long long best = 0;
        for (int set = 0; set < 1 << n; set++) {
            long long sw = 0, sv = 0;
            for (int i = 0; i < n; i++) if (set >> i & 1) sw += w[i], sv += v[i];
            if (sw <= W) best = max(best, sv);
        }
        CHECK(knapsack(w, v, W) == best);
    }
    puts("10000 random item sets against all subsets");
}
