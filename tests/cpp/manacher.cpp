// Compares src/topics/manacher/code.cpp with brute force on small random inputs.
#include "../../src/topics/manacher/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    CHECK(longestPalindrome("").empty());
    for (int it = 0; it < 20000; it++) {
        string s(rnd(1, 14), 'a'), best;
        for (char &c : s) c += rnd(0, 1);
        vector<int> len = manacher(s), want(2 * s.size() + 1);
        for (size_t i = 0; i < s.size(); i++)
            for (size_t j = i; j < s.size(); j++) {
                string x = s.substr(i, j - i + 1);
                if (string(x.rbegin(), x.rend()) != x) continue;
                want[i + j + 1] = max(want[i + j + 1], int(x.size()));
                if (x.size() > best.size()) best = x;
            }
        CHECK(len == want);
        CHECK(longestPalindrome(s) == best);
    }
    CHECK(longestPalindrome(string(500000, 'a')).size() == 500000);
    puts("20000 random words, one word with 5 * 10^5 letters");
}
