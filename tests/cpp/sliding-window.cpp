// Compares src/topics/sliding-window/code.cpp with brute force on small random inputs.
#include "../../src/topics/sliding-window/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 20000; it++) {
        int n = rnd(1, 12), k = rnd(1, n);
        vector<int> a(n), want;
        for (int &x : a) x = rnd(-5, 5);
        for (int i = 0; i + k <= n; i++) want.push_back(*max_element(a.begin() + i, a.begin() + i + k));
        CHECK(windowMax(a, k) == want);
    }
    puts("20000 random arrays against every window");
}
