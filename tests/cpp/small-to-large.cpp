// Compares src/topics/small-to-large/code.cpp with brute force on small random inputs.
#include "../../src/topics/small-to-large/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 5000; it++) {
        int n = rnd(1, 25);
        vector<int> parent(n + 1), colour(n + 1);
        vector<set<int>> want(n + 1);
        for (int v = 1; v <= n; v++) {
            if (v > 1) parent[v] = rnd(1, v - 1);
            colour[v] = rnd(1, 7);
            for (int u = v; u; u = parent[u]) want[u].insert(colour[v]);
        }
        vector<int> got = coloursBelow(parent, colour);
        for (int v = 1; v <= n; v++) CHECK(got[v] == int(want[v].size()));
    }
    // A chain of different colours is the worst case for pouring the wrong way: n^2 / 2 insertions.
    int n = 200000;
    vector<int> parent(n + 1), colour(n + 1);
    for (int v = 1; v <= n; v++) parent[v] = v - 1, colour[v] = v;
    clock_t start = clock();
    CHECK(coloursBelow(parent, colour)[1] == n);
    CHECK(clock() - start < 10 * CLOCKS_PER_SEC);
    puts("5000 random trees against walking up from every node, and a long chain in time");
}
