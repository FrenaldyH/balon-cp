// Compares src/topics/interactive/code.cpp with brute force on small random inputs.
#include "../../src/topics/interactive/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 4000; it++) {
        int n = rnd(1, 40);
        vector<int> a(n);
        iota(a.begin(), a.end(), 1);
        shuffle(a.begin(), a.end(), rng);
        int asked = 0, limit = 0;
        for (int i = 1; i <= n; i++) limit += int(ceil(log2(i)));
        string replies;
        // A judge that keeps the answer and counts the questions.
        auto judge = [&](int i, int j) {
            CHECK(1 <= i && i <= n && 1 <= j && j <= n);
            asked++;
            replies += a[i - 1] < a[j - 1] ? "YES\n" : "NO\n";
            return a[i - 1] < a[j - 1];
        };
        CHECK(findPermutation(n, judge) == a);
        CHECK(asked <= limit);
        // The same conversation through cin and cout: the replies are known now.
        istringstream in(to_string(n) + "\n" + replies);
        ostringstream out;
        auto *oldIn = cin.rdbuf(in.rdbuf());
        auto *oldOut = cout.rdbuf(out.rdbuf());
        solve();
        cin.rdbuf(oldIn), cout.rdbuf(oldOut);
        string expected = "!";
        for (int x : a) expected += " " + to_string(x);
        string all = out.str();
        CHECK(count(all.begin(), all.end(), '?') == asked);
        CHECK(all.substr(all.find('!')) == expected + "\n");
    }
    puts("4000 hidden permutations, with the number of questions checked");
}
