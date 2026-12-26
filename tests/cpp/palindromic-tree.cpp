// Compares src/topics/palindromic-tree/code.cpp with brute force on small random inputs.
#include "../../src/topics/palindromic-tree/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 10000; it++) {
        string s(rnd(0, 14), 'a');
        for (char &c : s) c += rnd(0, 1);
        PalindromicTree tree;
        map<string, int> want;
        for (size_t i = 0; i < s.size(); i++) {
            tree.add(s[i]);
            size_t best = 0;
            for (size_t j = 0; j <= i; j++) {
                string x = s.substr(j, i - j + 1);
                if (string(x.rbegin(), x.rend()) == x) want[x]++, best = max(best, x.size());
            }
            CHECK(tree.t[tree.last].len == int(best));
            CHECK(tree.distinct() == int(want.size()));
        }
        tree.occurrences();
        // Spell every node: letters on the way down, from the middle outwards.
        function<void(int, string)> visit = [&](int v, string x) {
            if (v > 1) CHECK(tree.t[v].count == want.at(x) && tree.t[v].len == int(x.size()));
            for (int c = 0; c < 26; c++) if (int u = tree.t[v].next[c]) {
                string y(1, char('a' + c));
                visit(u, v == 0 ? y : y + x + y);
            }
        };
        visit(0, ""), visit(1, "");
    }
    PalindromicTree big;
    for (int i = 0; i < 300000; i++) big.add('a');
    CHECK(big.distinct() == 300000);
    puts("10000 random words, one word with 3 * 10^5 letters");
}
