// Compares src/topics/digit-dp/code.cpp with brute force on small random inputs.
#include "../../src/topics/digit-dp/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int D = 1; D <= 12; D++) {
        int count = 0;
        for (int N = 1; N <= 5000; N++) {
            int sum = 0;
            for (int x = N; x; x /= 10) sum += x % 10;
            count += sum % D == 0;
            CHECK(countMultiples(to_string(N), D) == count);
        }
    }
    // With D = 1 every number counts, so a huge N checks the modulo: 10^30 mod p.
    long long p = 1;
    for (int i = 0; i < 30; i++) p = p * 10 % MOD;
    CHECK(countMultiples("1" + string(30, '0'), 1) == p);
    puts("every N up to 5000 for D up to 12, and one N with 31 digits");
}
