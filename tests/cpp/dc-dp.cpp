// Compares src/topics/dc-dp/code.cpp with brute force on small random inputs.
#include "../../src/topics/dc-dp/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

// All ways to cut the first n elements into k groups.
long long slow(const vector<int> &a, int n, int k) {
    if (k == 0) return n == 0 ? 0 : LLONG_MAX;
    long long best = LLONG_MAX, sum = 0;
    for (int j = n - 1; j >= k - 1; j--) {
        sum += a[j];
        long long rest = slow(a, j, k - 1);
        if (rest != LLONG_MAX) best = min(best, rest + sum * sum);
    }
    return best;
}
long long slowMerge(const vector<int> &a) {
    if (a.size() == 1) return 0;
    long long best = LLONG_MAX;
    for (size_t i = 0; i + 1 < a.size(); i++) {
        vector<int> b = a;
        b[i] += b[i + 1];
        b.erase(b.begin() + i + 1);
        best = min(best, b[i] + slowMerge(b));
    }
    return best;
}
int main() {
    SplitSquares s;
    for (int it = 0; it < 3000; it++) {
        vector<int> a(rnd(1, 9));
        for (int &v : a) v = rnd(0, it % 2 ? 3 : 30); // zeros and ties too
        for (int k = 1; k <= (int)a.size(); k++) CHECK(s.run(a, k) == slow(a, a.size(), k));
        a.resize(min<size_t>(a.size(), 7));
        CHECK(mergePiles(a) == slowMerge(a));
    }
    // A plain DP would need 200 * 20000^2 / 2 steps here.
    vector<int> big(20000);
    for (int &v : big) v = rnd(1, 100000);
    CHECK(s.run(big, 200) > 0);
    puts("3000 random arrays with every group count, merging piles, and 20000 elements in 200 groups");
}
