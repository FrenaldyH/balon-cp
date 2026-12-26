// Compares src/topics/kmp/code.cpp with brute force on small random inputs.
#include "../../src/topics/kmp/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

string word(int n, int letters) {
    string s(n, 'a');
    for (char &c : s) c = 'a' + rnd(0, letters - 1);
    return s;
}
int main() {
    CHECK(findAll("", "a").empty());
    for (int it = 0; it < 30000; it++) {
        string t = word(rnd(0, 16), 2), p = word(rnd(1, 6), 2);
        vector<int> want, pi = prefixFunction(p);
        for (int i = 0; i + p.size() <= t.size(); i++) if (t.compare(i, p.size(), p) == 0) want.push_back(i);
        CHECK(findAll(t, p) == want);
        for (int i = 0; i < (int)p.size(); i++) {
            int best = 0;
            for (int len = 1; len <= i; len++) if (p.substr(0, len) == p.substr(i + 1 - len, len)) best = len;
            CHECK(pi[i] == best);
        }
    }
    CHECK(findAll(string(1000000, 'a'), string(500000, 'a')).size() == 500001);
    puts("30000 random words, one text with 10^6 letters");
}
