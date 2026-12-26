// Compares src/topics/suffix-array/code.cpp with brute force on small random inputs.
#include "../../src/topics/suffix-array/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 10000; it++) {
        string s(rnd(1, 14), 'a');
        for (char &c : s) c += rnd(0, 1);
        int n = s.size();
        vector<int> want(n), sa = suffixArray(s);
        iota(want.begin(), want.end(), 0);
        sort(want.begin(), want.end(), [&](int a, int b) { return s.substr(a) < s.substr(b); });
        CHECK(sa == want);
        vector<int> lcp = lcpArray(s, sa);
        CHECK(int(lcp.size()) == n - 1);
        for (int i = 0; i + 1 < n; i++) {
            int h = 0;
            while (max(sa[i], sa[i + 1]) + h < n && s[sa[i] + h] == s[sa[i + 1] + h]) h++;
            CHECK(lcp[i] == h);
        }
        set<string> all;
        for (int i = 0; i < n; i++) for (int j = i; j < n; j++) all.insert(s.substr(i, j - i + 1));
        CHECK(distinctSubstrings(s) == (long long)all.size());
    }
    CHECK(distinctSubstrings(string(50000, 'a')) == 50000);
    puts("10000 random words, one word with 5 * 10^4 letters");
}
