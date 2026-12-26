// Compares src/topics/grid-paths/code.cpp with brute force on small random inputs.
#include "../../src/topics/grid-paths/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

long long walk(const vector<string> &g, int i, int j) {
    if (i >= (int)g.size() || j >= (int)g[0].size() || g[i][j] == '#') return 0;
    if (i == (int)g.size() - 1 && j == (int)g[0].size() - 1) return 1;
    return walk(g, i + 1, j) + walk(g, i, j + 1);
}

int main() {
    for (int it = 0; it < 5000; it++) {
        int n = rnd(1, 6), m = rnd(1, 6);
        vector<string> g(n, string(m, '.'));
        for (string &r : g) for (char &c : r) if (rnd(0, 4) == 0) c = '#';
        CHECK(countPaths(g) == walk(g, 0, 0));
    }
    // An open grid too large to walk: C(58, 29) mod p, from Pascal's triangle.
    vector<vector<int>> c(60, vector<int>(60, 0));
    for (int i = 0; i < 60; i++) for (int j = 0; j <= i; j++) c[i][j] = j == 0 ? 1 : (c[i - 1][j - 1] + c[i - 1][j]) % MOD;
    CHECK(countPaths(vector<string>(30, string(30, '.'))) == c[58][29]);
    puts("5000 random grids against walking every path, and one large open grid");
}
