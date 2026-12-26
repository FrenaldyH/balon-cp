// Compares src/topics/combinatorics/code.cpp with brute force on small random inputs.
#include "../../src/topics/combinatorics/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    const int N = 300;
    const long long M = 1000000007;
    Binomial b(N, M);
    vector<vector<long long>> pascal(N + 1, vector<long long>(N + 1));
    for (int n = 0; n <= N; n++) {
        pascal[n][0] = 1;
        for (int k = 1; k <= n; k++) pascal[n][k] = (pascal[n - 1][k - 1] + pascal[n - 1][k]) % M;
        for (int k = -1; k <= N; k++) CHECK(b.choose(n, k) == (k < 0 ? 0 : pascal[n][k]));
    }
    puts("every n and k up to 300 against Pascal's triangle");
}
