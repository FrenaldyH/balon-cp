// Compares src/topics/event-sweep/code.cpp with brute force on small random inputs.
#include "../../src/topics/event-sweep/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 30000; it++) {
        vector<pair<int, int>> g(rnd(0, 7));
        for (auto &[from, to] : g) from = rnd(0, 9), to = rnd(from + 1, 10);
        int want = 0;
        // Between two whole times nothing changes, so checking each unit of time is enough.
        for (int t = 0; t < 10; t++) want = max(want, (int)count_if(g.begin(), g.end(), [&](auto x) { return x.first <= t && t < x.second; }));
        CHECK(mostGuests(g) == want);
    }
    puts("30000 random guest lists");
}
