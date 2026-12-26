// Compares src/topics/divide-conquer/code.cpp with brute force on small random inputs.
#include "../../src/topics/divide-conquer/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\\n", #ok, __LINE__); exit(1); } } while (0)
vector<int> numbers(int n, int lo, int hi) { vector<int> a(n); for (int &x : a) x = rnd(lo, hi); return a; }

int main() {
    for (int it = 0; it < 30000; it++) {
        vector<int> a = numbers(rnd(0, 12), -5, 5), sorted = a;
        long long want = 0;
        for (size_t j = 0; j < a.size(); j++) for (size_t i = 0; i < j; i++) want += a[i] > a[j];
        sort(sorted.begin(), sorted.end());
        CHECK(inversions(a, 0, a.size()) == want);
        CHECK(a == sorted);
    }
    vector<int> down(200000);
    iota(down.rbegin(), down.rend(), 0);
    CHECK(inversions(down, 0, down.size()) == 19999900000LL);
    puts("30000 random arrays, and one with 2 * 10^5 elements");
}
