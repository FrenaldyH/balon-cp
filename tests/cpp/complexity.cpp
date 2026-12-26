// Compares src/topics/complexity/code.cpp with brute force on small random inputs.
#include "../../src/topics/complexity/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)
vector<int> numbers(int n, int lo, int hi) { vector<int> a(n); for (int &x : a) x = rnd(lo, hi); return a; }

int main() {
    for (int it = 0; it < 20000; it++) {
        vector<int> a = numbers(rnd(1, 12), -9, 9);
        long long best = LLONG_MIN;
        for (size_t l = 0; l < a.size(); l++)
            for (size_t r = l; r < a.size(); r++) best = max(best, accumulate(a.begin() + l, a.begin() + r + 1, 0LL));
        CHECK(slowBest(a) == best);
        CHECK(fastBest(a) == best);
    }
    CHECK(fastBest(vector<int>(1000000, 1000000000)) == 1000000000000000LL);
    puts("20000 random arrays, one with 10^6 elements");
}
