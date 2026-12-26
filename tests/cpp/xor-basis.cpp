// Compares src/topics/xor-basis/code.cpp with brute force on small random inputs.
#include "../../src/topics/xor-basis/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 10000; it++) {
        int n = rnd(0, 8);
        XorBasis basis;
        set<long long> all{0};
        while (n--) {
            // Some rounds use the highest bits, to test shifts beyond 32.
            long long x = (long long)rnd(0, 63) << (it % 2 ? 54 : 0);
            CHECK(basis.add(x) == !all.count(x));
            set<long long> more = all;
            for (long long y : all) more.insert(x ^ y);
            all = more;
            CHECK(basis.distinct() == (long long)all.size());
            CHECK(basis.best() == *all.rbegin());
        }
    }
    puts("10000 random lists against all subsets");
}
