// Compares src/topics/minimal-rotation/code.cpp with brute force on small random inputs.
#include "../../src/topics/minimal-rotation/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    CHECK(minRotation("a") == 0);
    for (int it = 0; it < 60000; it++) {
        string s(rnd(1, 14), 'a');
        for (char &c : s) c += rnd(0, 1);
        int best = 0;
        auto turn = [&](int i) { return s.substr(i) + s.substr(0, i); };
        for (int i = 1; i < (int)s.size(); i++) if (turn(i) < turn(best)) best = i;
        CHECK(minRotation(s) == best);
    }
    CHECK(minRotation(string(999999, 'b') + "a") == 999999);
    puts("60000 random words, one word with 10^6 letters");
}
