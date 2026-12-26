// Compares src/topics/game-theory/code.cpp with brute force on small random inputs.
#include "../../src/topics/game-theory/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 2000; it++) {
        vector<int> moves, piles(rnd(1, 3));
        for (int m = 1; m <= 6; m++) if (rnd(0, 1)) moves.push_back(m);
        for (int &p : piles) p = rnd(0, 7);
        // Plain search over all positions of all piles together.
        map<vector<int>, bool> memo;
        function<bool(vector<int>)> wins = [&](vector<int> a) {
            if (memo.count(a)) return memo[a];
            bool ok = false;
            for (int &p : a)
                for (int m : moves) if (m <= p) {
                    p -= m;
                    if (!wins(a)) ok = true;
                    p += m;
                }
            return memo[a] = ok;
        };
        CHECK(firstWins(piles, moves) == wins(piles));
    }
    // Nim: any number of stones may be taken, so the Grundy number is the size.
    vector<int> any(300);
    iota(any.begin(), any.end(), 1);
    vector<int> g = grundy(300, any);
    for (int x = 0; x <= 300; x++) CHECK(g[x] == x);
    puts("2000 random games against a full search, and Nim");
}
