// Compares src/topics/dynamic-segtree/code.cpp with brute force on small random inputs.
#include "../../src/topics/dynamic-segtree/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 2000; it++) {
        int size = rnd(0, 1) ? rnd(1, 20) : 1000000000;
        // Positions close to a few centres, so that ranges are not always empty.
        auto place = [&] { return size < 100 ? rnd(0, size - 1) : min(size - 1, rnd(0, 3) * 333333333 + rnd(0, 5)); };
        SparseTree t(size);
        map<int, long long> a;
        for (int step = 0; step < 40; step++) {
            int l = place(), r = place();
            if (l > r) swap(l, r);
            if (rnd(0, 1)) {
                int x = rnd(-30, 30);
                t.add(l, x), a[l] += x;
            } else {
                long long want = 0;
                for (auto [p, x] : a) if (l <= p && p <= r) want += x;
                CHECK(t.query(l, r) == want);
            }
        }
        CHECK(t.t.size() <= 2 + 40 * 31);
    }
    puts("2000 cases with positions up to 10^9 against std::map");
}
