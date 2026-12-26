// Compares src/topics/sorting/code.cpp with brute force on small random inputs.
#include "../../src/topics/sorting/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)
vector<int> numbers(int n, int lo, int hi) { vector<int> a(n); for (int &x : a) x = rnd(lo, hi); return a; }

int main() {
    for (int it = 0; it < 20000; it++) {
        vector<int> a = numbers(rnd(0, 12), -9, 9), want = a;
        long long inversions = 0;
        for (size_t i = 0; i < a.size(); i++) for (size_t j = i + 1; j < a.size(); j++) inversions += a[i] > a[j];
        sort(want.begin(), want.end());
        CHECK(bubbleSort(a) == inversions);
        CHECK(a == want);
        vector<pair<int, int>> v(rnd(0, 40));
        for (auto &[x, y] : v) x = rnd(0, 5), y = rnd(0, 5);
        vector<pair<int, int>> flipped;
        for (auto [x, y] : v) flipped.push_back({y, x});
        sort(flipped.begin(), flipped.end());
        sortByEnd(v);
        for (size_t i = 0; i < v.size(); i++) CHECK(v[i].second == flipped[i].first && v[i].first == flipped[i].second);
    }
    puts("20000 random arrays and lists of pairs");
}
