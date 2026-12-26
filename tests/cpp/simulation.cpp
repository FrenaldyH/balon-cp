// Compares src/topics/simulation/code.cpp with brute force on small random inputs.
#include "../../src/topics/simulation/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)
vector<int> numbers(int n, int lo, int hi) { vector<int> a(n); for (int &x : a) x = rnd(lo, hi); return a; }

int main() {
    for (int it = 0; it < 20000; it++) {
        int rows = rnd(1, 5), cols = rnd(1, 5);
        vector<string> g(rows, string(cols, '.'));
        for (string &row : g) for (char &c : row) if (rnd(0, 3) == 0) c = '#';
        int r = rnd(0, rows - 1), c = rnd(0, cols - 1), dr = 0, dc = 1;
        g[r][c] = '.';
        string commands(rnd(0, 15), 'F');
        for (char &ch : commands) ch = "FFLR"[rnd(0, 3)];
        Robot got = walk(g, {r, c, 1}, commands);
        // Turns by rotating a vector instead of using direction tables.
        for (char ch : commands) {
            if (ch == 'R') tie(dr, dc) = make_pair(dc, -dr);
            if (ch == 'L') tie(dr, dc) = make_pair(-dc, dr);
            if (ch == 'F' && r + dr >= 0 && r + dr < rows && c + dc >= 0 && c + dc < cols && g[r + dr][c + dc] == '.') r += dr, c += dc;
        }
        CHECK(got.r == r && got.c == c);
    }
    puts("20000 random boards");
}
