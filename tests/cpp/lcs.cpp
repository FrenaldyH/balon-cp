// Compares src/topics/lcs/code.cpp with brute force on small random inputs.
#include "../../src/topics/lcs/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

bool inside(const string &x, const string &s) {
    size_t k = 0;
    for (char ch : s) if (k < x.size() && x[k] == ch) k++;
    return k == x.size();
}

int main() {
    for (int it = 0; it < 5000; it++) {
        string s(rnd(0, 8), ' '), t(rnd(0, 8), ' ');
        for (char &ch : s) ch = 'a' + rnd(0, 2);
        for (char &ch : t) ch = 'a' + rnd(0, 2);
        size_t best = 0;
        for (int set = 0; set < 1 << s.size(); set++) {
            string x;
            for (size_t i = 0; i < s.size(); i++) if (set >> i & 1) x += s[i];
            if (inside(x, t)) best = max(best, x.size());
        }
        string got = lcs(s, t);
        CHECK(got.size() == best && inside(got, s) && inside(got, t));
    }
    puts("5000 random pairs against all subsequences");
}
