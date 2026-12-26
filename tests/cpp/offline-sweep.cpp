// Compares src/topics/offline-sweep/code.cpp with brute force on small random inputs.
#include "../../src/topics/offline-sweep/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 5000; it++) {
        int n = rnd(1, 30);
        vector<int> a(n);
        for (int &x : a) x = rnd(-4, 4);
        vector<pair<int, int>> q(rnd(1, 15));
        for (auto &[l, r] : q) l = rnd(0, n - 1), r = rnd(l, n - 1);
        vector<int> got = distinctInRanges(a, q);
        for (size_t i = 0; i < q.size(); i++)
            CHECK(got[i] == int(set<int>(a.begin() + q[i].first, a.begin() + q[i].second + 1).size()));
    }
    puts("5000 random cases against std::set");
}
