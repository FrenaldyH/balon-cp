// Compares src/topics/binary-search/code.cpp with brute force on small random inputs.
#include "../../src/topics/binary-search/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    CHECK(lowerBound({}, 5) == 0);
    for (int it = 0; it < 50000; it++) {
        vector<int> a(rnd(1, 12));
        for (int &x : a) x = rnd(-5, 5);
        sort(a.begin(), a.end());
        int x = rnd(-6, 6);
        CHECK(lowerBound(a, x) == lower_bound(a.begin(), a.end(), x) - a.begin());
    }
    puts("50000 random arrays against std::lower_bound");
}
