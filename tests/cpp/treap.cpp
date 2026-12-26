// Compares src/topics/treap/code.cpp with brute force on small random inputs.
#include "../../src/topics/treap/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 1500; it++) {
        vector<long long> a(rnd(1, 15));
        for (long long& x : a) x = rnd(-9, 9);
        Treap tree(a);
        for (int q = 0; q < 40; q++) {
            int l = rnd(0, a.size() - 1), r = rnd(l, a.size() - 1), kind = rnd(0, 2);
            if (kind == 0) tree.reverse(l, r), reverse(a.begin() + l, a.begin() + r + 1);
            if (kind == 1) tree.toEnd(l, r), rotate(a.begin() + l, a.begin() + r + 1, a.end());
            if (kind == 2) CHECK(tree.sum(l, r) == accumulate(a.begin() + l, a.begin() + r + 1, 0LL));
            if (q % 8 == 0) CHECK(tree.values() == a);
        }
        CHECK(tree.values() == a);
    }
    vector<long long> big(200000);
    iota(big.begin(), big.end(), 1);
    Treap tree(big); // sorted input would make a plain search tree a line
    for (int q = 0; q < 50000; q++) tree.toEnd(0, 99999), tree.reverse(1, 199998);
    CHECK(tree.sum(0, 199999) == 20000100000);
    puts("1500 random sequences against a plain vector, and 100000 operations on n = 200000");
}
