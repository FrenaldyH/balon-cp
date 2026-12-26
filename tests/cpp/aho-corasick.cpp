// Compares src/topics/aho-corasick/code.cpp with brute force on small random inputs.
#include "../../src/topics/aho-corasick/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    auto word = [](int lo, int hi) {
        string s(rnd(lo, hi), 'a');
        for (char &c : s) c += rnd(0, 1);
        return s;
    };
    for (int it = 0; it < 5000; it++) {
        AhoCorasick aho;
        vector<string> patterns(rnd(1, 6));
        for (string &p : patterns) p = word(1, 5), aho.add(p);
        aho.build();
        string t = word(0, 20);
        long long want = 0;
        for (const string &p : patterns)
            for (size_t i = 0; i + p.size() <= t.size(); i++) want += t.compare(i, p.size(), p) == 0;
        CHECK(aho.count(t) == want);
    }
    AhoCorasick big;
    for (int k = 1; k <= 400; k++) big.add(string(k, 'a'));
    big.build();
    CHECK(big.count(string(1000000, 'a')) == 400LL * 1000000 - 400LL * 399 / 2);
    puts("5000 random pattern lists, one text with 10^6 letters");
}
