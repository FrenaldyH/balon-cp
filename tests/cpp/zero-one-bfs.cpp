// Compares src/topics/zero-one-bfs/code.cpp with brute force on small random inputs.
#include "../../src/topics/zero-one-bfs/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 10000; it++) {
        int n = rnd(1, 5), m = rnd(1, 5);
        vector<string> g(n, string(m, '.'));
        for (auto &row : g) for (char &c : row) if (rnd(0, 1)) c = '#';
        // Repeats until nothing improves, whatever the order.
        vector<vector<int>> d(n, vector<int>(m, 1000));
        d[0][0] = g[0][0] == '#';
        for (bool moved = true; moved;) {
            moved = false;
            for (int i = 0; i < n; i++) for (int j = 0; j < m; j++) for (auto [r, c] : {pair{i, j + 1}, {i + 1, j}, {i, j - 1}, {i - 1, j}}) {
                if (r < 0 || c < 0 || r >= n || c >= m) continue;
                if (d[r][c] + (g[i][j] == '#') < d[i][j]) d[i][j] = d[r][c] + (g[i][j] == '#'), moved = true;
            }
        }
        CHECK(fewestWalls(g) == d[n - 1][m - 1]);
    }
    // Pushing to the wrong end still gives the right answer, only about 28 times slower (1384 ms against 49 ms).
    // CPU time, so a busy computer does not matter.
    vector<string> big(600, string(600, '.'));
    for (auto &row : big) for (char &c : row) if (rnd(0, 1)) c = '#';
    clock_t start = clock();
    fewestWalls(big);
    CHECK(clock() - start < CLOCKS_PER_SEC / 2);
    puts("10000 random grids against repeated relaxation, and a 600 x 600 grid in time");
}
