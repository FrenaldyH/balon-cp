// Compares src/topics/randomization/code.cpp with brute force on small random inputs.
#include "../../src/topics/randomization/code.cpp"

mt19937 steady(12345); // the page's own `rng` is seeded by the clock
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(steady); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 1500; it++) {
        vector<int> a(rnd(1, 14));
        for (int& x : a) x = rnd(1, it % 2 ? 2 : 5);
        Majority m(a);
        BagHash bag(a);
        auto sorted = [&](int l, int r) {
            vector<int> s(a.begin() + l, a.begin() + r + 1);
            return sort(s.begin(), s.end()), s;
        };
        int n = a.size();
        for (int l = 0; l < n; l++)
            for (int r = l; r < n; r++) {
                vector<int> s = sorted(l, r);
                int middle = s[s.size() / 2]; // the only possible answer
                bool exists = 2 * count(s.begin(), s.end(), middle) > (int)s.size();
                int i = m.find(l, r);
                CHECK((i >= 0) == exists);
                if (exists) CHECK(l <= i && i <= r && a[i] == middle);
            }
        for (int q = 0; q < 50; q++) {
            int l = rnd(0, n - 1), r = rnd(l, n - 1), x = rnd(0, n - 1), y = rnd(x, n - 1);
            CHECK((bag.of(l, r) == bag.of(x, y)) == (sorted(l, r) == sorted(x, y)));
        }
    }
    set<long long> seen;
    for (int i = 0; i < 1000; i++) seen.insert(randomIn(3, 7));
    CHECK((seen == set<long long>{3, 4, 5, 6, 7}));
    puts("1500 random arrays: majority of every range, and bags of random ranges, against sorting");
}
