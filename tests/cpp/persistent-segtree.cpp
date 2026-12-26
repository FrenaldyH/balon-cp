// Compares src/topics/persistent-segtree/code.cpp with brute force on small random inputs.
#include "../../src/topics/persistent-segtree/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 1500; it++) {
        int n = rnd(1, 12);
        PersistentTree tree(n);
        vector<int> root{0};
        vector<vector<long long>> copies{vector<long long>(n, 0)}; // every version in full
        for (int q = 0; q < 40; q++) {
            int v = rnd(0, root.size() - 1), p = rnd(0, n - 1), x = rnd(-9, 9);
            root.push_back(tree.add(root[v], p, x));
            copies.push_back(copies[v]);
            copies.back()[p] += x;
            int w = rnd(0, root.size() - 1), l = rnd(0, n - 1), r = rnd(l, n - 1);
            CHECK(tree.query(root[w], l, r) == accumulate(copies[w].begin() + l, copies[w].begin() + r + 1, 0LL));
        }
        // k-th smallest of a range: version i holds the first i values
        vector<int> a(rnd(1, 15)), at{0};
        PersistentTree count(20);
        for (int& x : a) x = rnd(0, 19), at.push_back(count.add(at.back(), x, 1));
        for (size_t l = 0; l < a.size(); l++)
            for (size_t r = l; r < a.size(); r++) {
                vector<int> s(a.begin() + l, a.begin() + r + 1);
                sort(s.begin(), s.end());
                for (size_t k = 0; k < s.size(); k++) CHECK(count.kth(at[l], at[r + 1], k + 1) == s[k]);
            }
    }
    PersistentTree big(200000);
    int root = 0;
    for (int i = 0; i < 200000; i++) root = big.add(root, i, 1);
    CHECK(big.query(root, 0, 199999) == 200000 && big.t.size() < 20 * 200000);
    puts("1500 random histories with every version compared, k-th smallest of every range, and n = 200000");
}
