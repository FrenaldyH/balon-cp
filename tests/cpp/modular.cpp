// Compares src/topics/modular/code.cpp with brute force on small random inputs.
#include "../../src/topics/modular/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int m = 1; m <= 40; m++) for (int a = 0; a <= 45; a++) {
        long long want = 1 % m;
        for (int b = 0; b <= 40; b++) {
            CHECK(power(a, b, m) == want);
            want = want * a % m;
        }
    }
    // Fermat: a^(p-1) = 1 for a prime p, also with large numbers.
    for (int it = 0; it < 1000; it++) CHECK(power(rnd(1, 1000000006), 1000000006, 1000000007) == 1);
    puts("small powers against repeated multiplication, large ones against Fermat");
}
