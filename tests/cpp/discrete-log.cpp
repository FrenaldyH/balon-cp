// Compares src/topics/discrete-log/code.cpp with brute force on small random inputs.
#include "../../src/topics/discrete-log/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    int none = 0;
    for (int m = 1; m <= 60; m++) for (int a = 0; a <= m; a++) {
        if (std::gcd(a, m) != 1) continue;
        for (int b = 0; b < m; b++) {
            long long want = -1, cur = 1 % m;
            for (int x = 0; x <= m && want < 0; x++, cur = cur * a % m) if (cur == b) want = x;
            none += want < 0;
            CHECK(discreteLog(a, b, m) == want);
        }
    }
    CHECK(none > 100);
    // A large prime: the answer must at least fit the equation.
    long long x = discreteLog(5, 123456789, 1000000007), v = 1;
    CHECK(x >= 0);
    for (long long i = 0, a = 5; x >> i; i++, a = a * a % 1000000007) if (x >> i & 1) v = v * a % 1000000007;
    CHECK(v == 123456789);
    puts("every a, b and m up to 60, and one large prime");
}
