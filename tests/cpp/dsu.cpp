// Compares src/topics/dsu/code.cpp with brute force on small random inputs.
#include "../../src/topics/dsu/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 5000; it++) {
        int n = rnd(1, 10);
        DSU d(n);
        vector<int> group(n);
        iota(group.begin(), group.end(), 0);
        for (int k = rnd(0, 15); k > 0; k--) {
            int a = rnd(0, n - 1), b = rnd(0, n - 1), from = group[b], to = group[a];
            CHECK(d.unite(a, b) == (from != to));
            for (int &x : group) if (x == from) x = to;
            CHECK(d.components == (int)set<int>(group.begin(), group.end()).size());
            for (int i = 0; i < n; i++) {
                CHECK(d.size[d.find(i)] == count(group.begin(), group.end(), group[i]));
                for (int j = 0; j < n; j++) CHECK((d.find(i) == d.find(j)) == (group[i] == group[j]));
            }
        }
    }
    DSU big(1000000);
    for (int i = 1; i < 1000000; i++) big.unite(i - 1, i);
    CHECK(big.components == 1);
    puts("5000 random sequences, one with 10^6 elements");
}
