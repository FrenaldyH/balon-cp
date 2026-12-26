// Compares src/topics/broken-profile/code.cpp with brute force on small random inputs.
#include "../../src/topics/broken-profile/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int n = 1; n <= 6; n++)
        for (int m = 1; m <= 6; m++) {
            // Covers the first empty cell in every possible way.
            vector<vector<char>> full(n, vector<char>(m));
            function<long long(int)> fill = [&](int at) -> long long {
                while (at < n * m && full[at / m][at % m]) at++;
                if (at == n * m) return 1;
                int i = at / m, j = at % m;
                long long ways = 0;
                full[i][j] = 1;
                if (j + 1 < m && !full[i][j + 1]) full[i][j + 1] = 1, ways += fill(at), full[i][j + 1] = 0;
                if (i + 1 < n) full[i + 1][j] = 1, ways += fill(at), full[i + 1][j] = 0;
                full[i][j] = 0;
                return ways;
            };
            CHECK(countTilings(n, m) == fill(0));
        }
    CHECK(countTilings(8, 8) == 12988816); // the well-known chessboard
    CHECK(countTilings(7, 10) == countTilings(10, 7));
    puts("all boards up to 6 x 6 against full search, plus the chessboard");
}
