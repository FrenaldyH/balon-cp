// Compares src/topics/set-map/code.cpp with brute force on small random inputs.
#include "../../src/topics/set-map/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)
vector<int> numbers(int n, int lo, int hi) { vector<int> a(n); for (int &x : a) x = rnd(lo, hi); return a; }

int main() {
    for (int it = 0; it < 50000; it++) {
        vector<int> a = numbers(rnd(0, 10), -9, 9);
        int x = rnd(-12, 12), first = -1;
        for (int i = 0; i < (int)a.size() && first < 0; i++) for (int j = 0; j < i; j++) if (a[i] + a[j] == x) first = i;
        auto [p, q] = findPair(a, x);
        CHECK(q == first);
        if (q >= 0) CHECK(p >= 0 && p < q && a[p] + a[q] == x);
        else CHECK(p == -1);
    }
    puts("50000 random arrays");
}
