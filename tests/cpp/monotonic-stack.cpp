// Compares src/topics/monotonic-stack/code.cpp with brute force on small random inputs.
#include "../../src/topics/monotonic-stack/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    CHECK(previousSmaller({}).empty());
    for (int it = 0; it < 20000; it++) {
        vector<int> a(rnd(1, 12));
        for (int &x : a) x = rnd(-3, 3);
        vector<int> got = previousSmaller(a);
        for (int i = 0; i < (int)a.size(); i++) {
            int j = i - 1;
            while (j >= 0 && a[j] >= a[i]) j--;
            CHECK(got[i] == j);
        }
    }
    vector<int> big(1000000);
    iota(big.rbegin(), big.rend(), 0);
    CHECK(previousSmaller(big).back() == -1);
    puts("20000 random arrays, one with 10^6 elements");
}
