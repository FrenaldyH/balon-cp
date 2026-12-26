// Compares src/topics/functional-graph/code.cpp with brute force on small random inputs.
#include "../../src/topics/functional-graph/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\\n", #ok, __LINE__); exit(1); } } while (0)
vector<int> numbers(int n, int lo, int hi) { vector<int> a(n); for (int &x : a) x = rnd(lo, hi); return a; }

int main() {
    for (int it = 0; it < 30000; it++) {
        int n = rnd(1, 10);
        vector<int> go = numbers(n, 0, n - 1);
        vector<bool> got = onCycle(go);
        for (int s = 0; s < n; s++) {
            // s is on a cycle if some walk of 1 to n steps comes back to it.
            bool want = false;
            for (int u = go[s], k = 1; k <= n; k++, u = go[u]) want = want || u == s;
            CHECK(got[s] == want);
        }
    }
    puts("30000 random functional graphs");
}
