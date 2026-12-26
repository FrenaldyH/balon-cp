// Compares src/topics/coordinate-compression/code.cpp with brute force on small random inputs.
#include "../../src/topics/coordinate-compression/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\\n", #ok, __LINE__); exit(1); } } while (0)
vector<int> numbers(int n, int lo, int hi) { vector<int> a(n); for (int &x : a) x = rnd(lo, hi); return a; }

int main() {
    for (int it = 0; it < 30000; it++) {
        vector<int> a = numbers(rnd(0, 10), -8, 8);
        for (int &x : a) x *= 100000000;
        vector<int> r = compress(a);
        CHECK(r.size() == a.size());
        for (size_t i = 0; i < a.size(); i++) {
            set<int> smaller;
            for (int x : a) if (x < a[i]) smaller.insert(x);
            CHECK(r[i] == (int)smaller.size());
        }
    }
    puts("30000 random arrays with values up to 8 * 10^8");
}
