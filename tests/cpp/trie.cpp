// Compares src/topics/trie/code.cpp with brute force on small random inputs.
#include "../../src/topics/trie/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    auto word = [](int lo, int hi) {
        string s(rnd(lo, hi), 'a');
        for (char &c : s) c += rnd(0, 2);
        return s;
    };
    for (int it = 0; it < 3000; it++) {
        Trie trie;
        vector<string> words(rnd(0, 12));
        for (string &w : words) w = word(0, 5), trie.add(w);
        for (int q = 0; q < 10; q++) {
            string p = word(0, 5);
            CHECK(trie.count(p) == count_if(words.begin(), words.end(), [&](const string &w) { return w.compare(0, p.size(), p) == 0; }));
        }
        set<string> prefixes{""};
        for (const string &w : words) for (size_t k = 1; k <= w.size(); k++) prefixes.insert(w.substr(0, k));
        CHECK(trie.next.size() == prefixes.size());
        CHECK(accumulate(trie.ends.begin(), trie.ends.end(), 0) == int(words.size()));
    }
    Trie big;
    big.add(string(1000000, 'z'));
    CHECK(big.count(string(999999, 'z')) == 1);
    puts("3000 random word lists, one word with 10^6 letters");
}
