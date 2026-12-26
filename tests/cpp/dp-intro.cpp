// Compares src/topics/dp-intro/code.cpp with brute force on small random inputs.
#include "../../src/topics/dp-intro/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

// Tries every sequence of jumps.
long long walk(const vector<int> &h, int i) {
    if (i == (int)h.size() - 1) return 0;
    long long best = LLONG_MAX;
    for (int j = i + 1; j <= i + 2 && j < (int)h.size(); j++) best = min(best, walk(h, j) + abs(h[i] - h[j]));
    return best;
}

int main() {
    for (int it = 0; it < 5000; it++) {
        vector<int> h(rnd(1, 12));
        for (int &x : h) x = rnd(0, 50);
        CHECK(frog(h) == walk(h, 0));
    }
    puts("5000 random stone rows against all jump sequences");
}
