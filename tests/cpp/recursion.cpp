// Compares src/topics/recursion/code.cpp with brute force on small random inputs.
#include "../../src/topics/recursion/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)
vector<int> numbers(int n, int lo, int hi) { vector<int> a(n); for (int &x : a) x = rnd(lo, hi); return a; }

int main() {
    const int known[] = {1, 0, 0, 2, 10, 4, 40, 92};
    for (int n = 1; n <= 8; n++) CHECK(Queens(vector<string>(n, string(n, '.'))).ways == known[n - 1]);
    for (int it = 0; it < 2000; it++) {
        int n = rnd(1, 6), ways = 0;
        vector<string> g(n, string(n, '.'));
        for (string &row : g) for (char &c : row) if (rnd(0, 4) == 0) c = '#';
        // Queens on different rows and columns form a permutation.
        vector<int> q(n);
        iota(q.begin(), q.end(), 0);
        do {
            bool ok = true;
            for (int r = 0; r < n; r++) {
                ok &= g[r][q[r]] != '#';
                for (int s = 0; s < r; s++) ok &= abs(q[r] - q[s]) != r - s;
            }
            ways += ok;
        } while (next_permutation(q.begin(), q.end()));
        CHECK(Queens(g).ways == ways);
    }
    puts("n = 1 to 8 against known counts, 2000 random boards");
}
