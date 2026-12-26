// Compares src/topics/mo/code.cpp with brute force on small random inputs.
#include "../../src/topics/mo/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 5000; it++) {
        int n = rnd(1, 30);
        vector<int> a(n);
        for (int &x : a) x = rnd(0, 8);
        vector<pair<int, int>> q(rnd(1, 15));
        for (auto &[l, r] : q) l = rnd(0, n - 1), r = rnd(l, n - 1);
        vector<int> got = distinctInRanges(a, q);
        for (size_t i = 0; i < q.size(); i++)
            CHECK(got[i] == int(set<int>(a.begin() + q[i].first, a.begin() + q[i].second + 1).size()));
    }
    // A bad order gives the same answers but walks about n * q steps. CPU time, so a busy computer does not matter.
    int n = 100000;
    vector<int> a(n);
    for (int &x : a) x = rnd(0, n);
    vector<pair<int, int>> q(n);
    for (auto &[l, r] : q) l = rnd(0, n - 1), r = rnd(l, n - 1);
    clock_t start = clock();
    distinctInRanges(a, q);
    CHECK(clock() - start < 20 * CLOCKS_PER_SEC);
    puts("5000 random cases against std::set, and 100000 queries in time");
}
