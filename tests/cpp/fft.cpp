// Compares src/topics/fft/code.cpp with brute force on small random inputs.
#include "../../src/topics/fft/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

vector<long long> slow(const vector<long long>& a, const vector<long long>& b) {
    vector<long long> c(a.size() + b.size() - 1);
    for (size_t i = 0; i < a.size(); i++)
        for (size_t j = 0; j < b.size(); j++) c[i + j] = (c[i + j] + a[i] * b[j]) % MOD;
    return c;
}

int main() {
    for (int it = 0; it < 4000; it++) {
        long long top = it % 2 ? 9 : MOD - 1;
        vector<long long> a(rnd(1, 40)), b(rnd(1, 40));
        for (auto* v : {&a, &b})
            for (long long& x : *v) x = uniform_int_distribution<long long>(0, top)(rng);
        CHECK(multiply(a, b) == slow(a, b));
        a.resize(1 << rnd(0, 6));
        vector<long long> t = a;
        ntt(t, false), ntt(t, true);
        CHECK(t == a);
    }
    CHECK(multiply({}, {1, 2}).empty());
    int n = 300000; // all ones: the k-th coefficient counts the pairs
    vector<long long> c = multiply(vector<long long>(n, 1), vector<long long>(n, 1));
    for (int k = 0; k < 2 * n - 1; k++) CHECK(c[k] == min(k + 1, 2 * n - 1 - k));
    puts("4000 random products against every pair, there and back, and n = 300000");
}
