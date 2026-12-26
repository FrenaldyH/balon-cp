// Compares src/topics/cdq/code.cpp with brute force on small random inputs.
#include "../../src/topics/cdq/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    Cdq cdq;
    CHECK(cdq.run({}) == 0);
    for (int it = 0; it < 5000; it++) {
        int n = rnd(1, 25), size = it % 2 ? 4 : 1000;
        vector<array<int, 2>> p(n);
        for (auto &[x, y] : p) x = rnd(-size, size), y = rnd(-size, size);
        long long want = 0;
        for (int j = 0; j < n; j++)
            for (int i = 0; i < j; i++) want += p[i][0] < p[j][0] && p[i][1] < p[j][1];
        CHECK(cdq.run(p) == want);
        CHECK(count(cdq.bit.begin(), cdq.bit.end(), 0) == n + 1); // left empty for the next part
    }
    vector<array<int, 2>> rising(100000);
    for (int i = 0; i < 100000; i++) rising[i] = {i, i};
    CHECK(cdq.run(rising) == 100000LL * 99999 / 2);
    puts("5000 random lists against checking every pair, and 100000 rising points");
}
