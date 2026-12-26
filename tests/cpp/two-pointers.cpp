// Compares src/topics/two-pointers/code.cpp with brute force on small random inputs.
#include "../../src/topics/two-pointers/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)
vector<int> numbers(int n, int lo, int hi) { vector<int> a(n); for (int &x : a) x = rnd(lo, hi); return a; }

int main() {
    for (int it = 0; it < 50000; it++) {
        vector<int> a = numbers(rnd(0, 10), -9, 9);
        int x = rnd(-20, 20);
        long long want = 0;
        for (size_t i = 0; i < a.size(); i++) for (size_t j = 0; j < i; j++) want += a[i] + a[j] <= x;
        CHECK(countPairs(a, x) == want);
    }
    CHECK(countPairs(vector<int>(200000, 2000000000), 2000000000) == 0);
    CHECK(countPairs(vector<int>(200000, 1), 2) == 19999900000LL);
    puts("50000 random arrays, and two with 2 * 10^5 elements");
}
