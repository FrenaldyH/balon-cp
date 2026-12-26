// Compares src/topics/wavelet/code.cpp with brute force on small random inputs.
#include "../../src/topics/wavelet/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 3000; it++) {
        int bits = rnd(1, 5);
        vector<int> a(rnd(1, 14));
        for (int& x : a) x = rnd(0, (1 << bits) - 1);
        Wavelet w(a, bits);
        for (size_t l = 0; l < a.size(); l++)
            for (size_t r = l + 1; r <= a.size(); r++) {
                vector<int> s(a.begin() + l, a.begin() + r);
                sort(s.begin(), s.end());
                for (size_t k = 0; k < s.size(); k++) CHECK(w.kth(l, r, k + 1) == s[k]);
                for (int x = 0; x <= (1 << bits) + 1; x++) CHECK(w.below(l, r, x) == lower_bound(s.begin(), s.end(), x) - s.begin());
            }
    }
    int n = 200000;
    vector<int> big(n);
    for (int i = 0; i < n; i++) big[i] = n - 1 - i;
    Wavelet w(big, 18);
    for (int q = 0; q < 200000; q++) {
        int l = rnd(0, n - 1), r = rnd(l + 1, n), k = rnd(1, r - l);
        CHECK(w.kth(l, r, k) == n - r + k - 1);
    }
    puts("3000 random arrays: every range, every k, every x, and 200000 questions on n = 200000");
}
