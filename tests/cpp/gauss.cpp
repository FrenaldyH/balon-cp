// Compares src/topics/gauss/code.cpp with brute force on small random inputs.
#include "../../src/topics/gauss/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    int single = 0;
    for (int it = 0; it < 20000; it++) {
        int n = rnd(1, 3), p = vector<int>{2, 3, 5}[rnd(0, 2)], total = 1;
        vector<vector<long long>> a(n, vector<long long>(n + 1));
        for (auto &row : a) for (auto &x : row) x = rnd(0, p - 1);
        for (int i = 0; i < n; i++) total *= p;
        vector<vector<long long>> found;
        for (int code = 0; code < total; code++) {
            vector<long long> x(n);
            for (int i = 0, c = code; i < n; i++, c /= p) x[i] = c % p;
            bool ok = true;
            for (auto &row : a) ok = ok && inner_product(x.begin(), x.end(), row.begin(), 0LL) % p == row[n];
            if (ok) found.push_back(x);
        }
        auto got = solve(a, p);
        single += found.size() == 1;
        CHECK(found.size() == 1 ? got == found[0] : got.empty());
    }
    CHECK(single > 5000);
    puts("20000 random systems against every assignment");
}
