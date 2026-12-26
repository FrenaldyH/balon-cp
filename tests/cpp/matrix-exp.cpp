// Compares src/topics/matrix-exp/code.cpp with brute force on small random inputs.
#include "../../src/topics/matrix-exp/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    long long a = 0, b = 1;
    for (int n = 0; n <= 5000; n++) {
        CHECK(fibonacci(n) == a);
        tie(a, b) = pair{b, (a + b) % MOD};
    }
    // Number of walks with exactly e edges, against stepping one edge at a time.
    for (int it = 0; it < 300; it++) {
        int k = rnd(1, 5), e = rnd(0, 12);
        Matrix m(k, vector<long long>(k)), want(k, vector<long long>(k));
        for (auto &row : m) for (auto &x : row) x = rnd(0, 3);
        for (int s = 0; s < k; s++) {
            vector<long long> ways(k);
            ways[s] = 1;
            for (int step = 0; step < e; step++) {
                vector<long long> next(k);
                for (int i = 0; i < k; i++) for (int j = 0; j < k; j++) next[j] = (next[j] + ways[i] * m[i][j]) % MOD;
                ways = next;
            }
            want[s] = ways;
        }
        CHECK(power(m, e) == want);
    }
    // F(n + 1)^2 + F(n)^2 = F(2n + 1), for an n that no loop can reach.
    long long n = 400000000000000000LL, x = fibonacci(n), y = fibonacci(n + 1);
    CHECK((x * x + y * y) % MOD == fibonacci(2 * n + 1));
    puts("first 5001 Fibonacci numbers, 300 random matrices, and an identity near 10^18");
}
