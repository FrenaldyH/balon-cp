// Compares src/topics/burnside/code.cpp with brute force on small random inputs.
#include "../../src/topics/burnside/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int n = 1; n <= 9; n++) for (int k = 1; k <= 4; k++) {
        int total = 1;
        for (int i = 0; i < n; i++) total *= k;
        // Every colouring is a number in base k. Keep the smallest one of all its rotations.
        set<int> seen;
        for (int code = 0; code < total; code++) {
            int best = code, x = code;
            for (int r = 0; r < n; r++) x = x / k + x % k * (total / k), best = min(best, x);
            seen.insert(best);
        }
        CHECK(necklaces(n, k) == (long long)seen.size());
    }
    puts("up to 9 beads and 4 colours against every colouring");
}
