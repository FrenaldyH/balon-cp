// Compares src/topics/bitwise/code.cpp with brute force on small random inputs.
#include "../../src/topics/bitwise/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)
vector<int> numbers(int n, int lo, int hi) { vector<int> a(n); for (int &x : a) x = rnd(lo, hi); return a; }

int main() {
    for (int it = 0; it < 200000; it++) {
        unsigned a = rng() >> rnd(0, 31), b = rng() >> rnd(0, 31);
        Results r = combine(a, b);
        CHECK(r.both == (a & b) && r.any == (a | b) && r.diff == (a ^ b));
        CHECK((unsigned long long)a + b == (unsigned long long)r.diff + 2ULL * r.both);
        int i = rnd(0, 31);
        CHECK(has(a, i) == bitset<32>(a)[i]);
        CHECK(lowestBit(a) == (a ? 1u << __builtin_ctz(a) : 0));
        CHECK(isPowerOfTwo(a) == (__builtin_popcount(a) == 1));
    }
    CHECK(!isPowerOfTwo(0) && isPowerOfTwo(1u << 31) && lowestBit(0) == 0);
    puts("200000 random pairs");
}
