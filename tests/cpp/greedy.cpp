// Compares src/topics/greedy/code.cpp with brute force on small random inputs.
#include "../../src/topics/greedy/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)
vector<int> numbers(int n, int lo, int hi) { vector<int> a(n); for (int &x : a) x = rnd(lo, hi); return a; }

int main() {
    for (int it = 0; it < 5000; it++) {
        int n = rnd(0, 9), best = 0;
        vector<pair<int, int>> m(n);
        for (auto &[s, e] : m) s = rnd(0, 15), e = rnd(s + 1, 17);
        for (int set = 0; set < 1 << n; set++) {
            bool ok = true;
            for (int i = 0; i < n; i++) for (int j = 0; j < i; j++)
                if (set >> i & 1 && set >> j & 1) ok &= m[i].second <= m[j].first || m[j].second <= m[i].first;
            if (ok) best = max(best, __builtin_popcount(set));
        }
        CHECK(mostMovies(m) == best);
    }
    puts("5000 random schedules against all subsets");
}
