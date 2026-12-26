// Compares src/topics/suffix-automaton/code.cpp with brute force on small random inputs.
#include "../../src/topics/suffix-automaton/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 10000; it++) {
        string s(rnd(1, 12), 'a');
        for (char &c : s) c += rnd(0, 2);
        SuffixAutomaton a;
        set<string> all;
        for (size_t i = 0; i < s.size(); i++) {
            a.add(s[i]);
            for (size_t j = 0; j <= i; j++) all.insert(s.substr(j, i - j + 1));
            CHECK(a.distinct() == (long long)all.size());
        }
        CHECK(a.st.size() <= max<size_t>(2, 2 * s.size()));
        // A word can be spelled from state 0 exactly when it is a substring.
        for (int q = 0; q < 20; q++) {
            string p(rnd(1, 5), 'a');
            for (char &c : p) c += rnd(0, 2);
            int v = 0;
            bool ok = true;
            for (char c : p) if (ok) v = a.st[v].next[c - 'a'], ok = v != 0;
            CHECK(ok == (s.find(p) != string::npos));
        }
    }
    SuffixAutomaton big;
    for (int i = 0; i < 300000; i++) big.add('a');
    CHECK(big.distinct() == 300000);
    puts("10000 random words, one word with 3 * 10^5 letters");
}
