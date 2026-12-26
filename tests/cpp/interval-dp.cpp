// Compares src/topics/interval-dp/code.cpp with brute force on small random inputs.
#include "../../src/topics/interval-dp/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

// Tries every order of merging neighbours.
long long merge_all(vector<int> a) {
    if (a.size() <= 1) return 0;
    long long best = LLONG_MAX;
    for (size_t i = 0; i + 1 < a.size(); i++) {
        vector<int> b = a;
        b[i] += b[i + 1];
        b.erase(b.begin() + i + 1);
        best = min(best, b[i] + merge_all(b));
    }
    return best;
}

int main() {
    for (int it = 0; it < 1000; it++) {
        vector<int> a(rnd(1, 7));
        for (int &x : a) x = rnd(1, 30);
        CHECK(mergeCost(a) == merge_all(a));
    }
    puts("1000 random rows against every merging order");
}
