// Compares src/topics/flood-fill/code.cpp with brute force on small random inputs.
#include "../../src/topics/flood-fill/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 10000; it++) {
        int n = rnd(1, 6), m = rnd(1, 6);
        vector<string> g(n, string(m, '.'));
        for (auto &r : g) for (char &c : r) if (rnd(0, 9) < 4) c = '#';
        // Labels: every open cell takes the smallest label among its neighbours until nothing changes.
        vector<int> id(n * m);
        iota(id.begin(), id.end(), 0);
        auto join = [&](int a, int b) { if (g[a / m][a % m] == '.' && g[b / m][b % m] == '.') id[a] = id[b] = min(id[a], id[b]); };
        for (int k = 0; k < n * m; k++) for (int c = 0; c < n * m; c++) {
            if (c % m) join(c, c - 1);
            if (c >= m) join(c, c - m);
        }
        map<int, int> size; // ordered by the first cell of the room, like the scan
        for (int c = 0; c < n * m; c++) if (g[c / m][c % m] == '.') size[id[c]]++;
        vector<int> want;
        for (auto [label, s] : size) want.push_back(s);
        CHECK(rooms(g) == want);
    }
    puts("10000 random grids");
}
