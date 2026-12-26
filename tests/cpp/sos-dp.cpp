// Compares src/topics/sos-dp/code.cpp with brute force on small random inputs.
#include "../../src/topics/sos-dp/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 1000; it++) {
        int k = rnd(0, 7);
        vector<long long> f(1 << k);
        for (auto &x : f) x = rnd(-50, 50);
        vector<long long> got = subsetSums(f, k);
        for (int mask = 0; mask < 1 << k; mask++) {
            long long want = 0;
            for (int sub = 0; sub < 1 << k; sub++) if ((sub & mask) == sub) want += f[sub];
            CHECK(got[mask] == want);
        }
    }
    puts("1000 random tables against every pair of masks");
}
