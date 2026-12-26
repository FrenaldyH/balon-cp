// Compares src/topics/constructive/code.cpp with brute force on small random inputs.
#include "../../src/topics/constructive/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int n = 1; n <= 2000; n++) {
        vector<int> group = halfGroup(n);
        long long total = n * (n + 1LL) / 2;
        CHECK(group.empty() == (total % 2 == 1));
        if (group.empty()) continue;
        CHECK(accumulate(group.begin(), group.end(), 0LL) * 2 == total);
        CHECK(set<int>(group.begin(), group.end()).size() == group.size());
        for (int x : group) CHECK(1 <= x && x <= n);
    }
    // An odd total really is impossible: try every subset.
    for (int n = 1; n <= 12; n++) {
        bool possible = false;
        for (int s = 0; s < 1 << n; s++) {
            int a = 0, b = 0;
            for (int k = 1; k <= n; k++) (s >> (k - 1) & 1 ? a : b) += k;
            possible |= a == b;
        }
        CHECK(possible == !halfGroup(n).empty());
    }
    CHECK(!halfGroup(1000000).empty());
    puts("all n up to 2000, and every subset for n up to 12");
}
