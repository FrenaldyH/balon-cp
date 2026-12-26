// Compares src/topics/catalan/code.cpp with brute force on small random inputs.
#include "../../src/topics/catalan/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    // Every row with n of both brackets: correct ones, and the images of the bad ones.
    for (int n = 1; n <= 8; n++) {
        string s = string(n, '(') + string(n, ')');
        set<string> images;
        int good = 0;
        do {
            int h = 0;
            bool ok = true;
            for (char c : s) h += c == '(' ? 1 : -1, ok &= h >= 0;
            if (ok) { good++; CHECK(reflect(s) == s); continue; }
            string t = reflect(s);
            CHECK(count(t.begin(), t.end(), '(') == n - 1);
            CHECK(images.insert(t).second);
        } while (next_permutation(s.begin(), s.end()));
        CHECK(catalan(n) == good);
        CHECK(choose(2 * n, n + 1) == (long long)images.size());
    }
    CHECK(catalan(0) == 1);
    // Stars and bars against a plain recursion.
    function<long long(int, int)> ways = [&](int n, int k) -> long long {
        if (k == 1) return 1;
        long long total = 0;
        for (int x = 0; x <= n; x++) total += ways(n - x, k - 1);
        return total;
    };
    for (int n = 0; n <= 9; n++) for (int k = 1; k <= 6; k++) CHECK(share(n, k) == ways(n, k));
    // Big values against the recurrence C(n + 1) = C(n) * 2(2n + 1) / (n + 2).
    long long c = 1;
    for (int n = 0; n < 1000; n++) {
        CHECK(catalan(n) == c);
        c = c * (2 * (2 * n + 1)) % MOD * power(n + 2, MOD - 2) % MOD;
    }
    puts("all rows up to 16 brackets, small shares, 1000 Catalan numbers");
}
