// Compares src/topics/hashing/code.cpp with brute force on small random inputs.
#include "../../src/topics/hashing/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    int equal = 0;
    for (int it = 0; it < 3000; it++) {
        int n = rnd(1, 12);
        string s(n, 'a');
        for (char &c : s) c = (char)('a' + rnd(0, 1));
        Hash h(s, randomBase());
        for (int len = 1; len <= n; len++) for (int i = 0; i + len <= n; i++) for (int j = 0; j + len <= n; j++) {
            bool want = s.substr(i, len) == s.substr(j, len);
            equal += want;
            CHECK(h.same(i, j, len) == want);
        }
        // Two strings with the same base can be compared too.
        CHECK(Hash(s, h.B).get(0, n) == h.get(0, n));
    }
    CHECK(equal > 10000);
    puts("3000 random strings, every pair of substrings");
}
