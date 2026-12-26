// Compares src/topics/bitset/code.cpp with brute force on small random inputs.
#include "../../src/topics/bitset/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 500; it++) {
        vector<int> w(rnd(0, 9));
        for (int &x : w) x = rnd(1, rnd(0, 1) ? 10 : 11000);
        set<int> want;
        for (int pick = 0; pick < 1 << w.size(); pick++) {
            int s = 0;
            for (size_t i = 0; i < w.size(); i++) if (pick >> i & 1) s += w[i];
            want.insert(s);
        }
        CHECK(subsetSums(w) == vector<int>(want.begin(), want.end()));
    }
    puts("500 random sets of weights against all subsets");
}
