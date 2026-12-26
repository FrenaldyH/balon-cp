// Compares src/topics/euclid/code.cpp with brute force on small random inputs.
#include "../../src/topics/euclid/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 100000; it++) {
        long long a = rnd(0, 60), b = rnd(0, 60), x, y;
        if (it % 2) a = rnd(1, 1000000000) * 1000000000LL + rnd(0, 999), b = rnd(1, 1000000000) * 1000000000LL;
        long long g = extgcd(a, b, x, y);
        CHECK(g == std::gcd(a, b));
        CHECK((__int128)a * x + (__int128)b * y == g);
    }
    puts("100000 random pairs, small and near 10^18");
}
