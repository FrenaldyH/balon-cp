// Compares src/topics/difference-array/code.cpp with brute force on small random inputs.
#include "../../src/topics/difference-array/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)
vector<int> numbers(int n, int lo, int hi) { vector<int> a(n); for (int &x : a) x = rnd(lo, hi); return a; }

int main() {
    for (int it = 0; it < 20000; it++) {
        int n = rnd(1, 10);
        vector<Update> updates(rnd(0, 8));
        vector<long long> want(n);
        for (auto &[l, r, v] : updates) {
            l = rnd(0, n - 1), r = rnd(l, n - 1), v = rnd(-9, 9);
            for (int i = l; i <= r; i++) want[i] += v;
        }
        CHECK(applyAll(n, updates) == want);
    }
    puts("20000 random lists of updates");
}
