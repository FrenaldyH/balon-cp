// Compares src/topics/complete-search/code.cpp with brute force on small random inputs.
#include "../../src/topics/complete-search/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)
vector<int> numbers(int n, int lo, int hi) { vector<int> a(n); for (int &x : a) x = rnd(lo, hi); return a; }

int main() {
    for (int it = 0; it < 20000; it++) {
        vector<pair<int, int>> p(rnd(1, 8));
        for (auto &[x, y] : p) x = rnd(-9, 9), y = rnd(-9, 9);
        long long best = 0;
        for (auto a : p) for (auto b : p) best = max(best, (long long)(pow(a.first - b.first, 2) + pow(a.second - b.second, 2) + 0.5));
        CHECK(farthest(p) == best);
    }
    CHECK(farthest({{-1000000000, -1000000000}, {1000000000, 1000000000}}) == 8000000000000000000LL);
    puts("20000 random sets, and the largest coordinates");
}
