// Compares src/topics/prefix-sum/code.cpp with brute force on small random inputs.
#include "../../src/topics/prefix-sum/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)
vector<int> numbers(int n, int lo, int hi) { vector<int> a(n); for (int &x : a) x = rnd(lo, hi); return a; }

int main() {
    for (int it = 0; it < 5000; it++) {
        vector<int> a = numbers(rnd(1, 10), -9, 9);
        PrefixSum p(a);
        for (int l = 0; l < (int)a.size(); l++) for (int r = l; r < (int)a.size(); r++)
            CHECK(p.sum(l, r) == accumulate(a.begin() + l, a.begin() + r + 1, 0LL));
    }
    CHECK(PrefixSum(vector<int>(200000, 1000000000)).sum(0, 199999) == 200000000000000LL);
    puts("all ranges of 5000 random arrays, and a sum of 2 * 10^14");
}
