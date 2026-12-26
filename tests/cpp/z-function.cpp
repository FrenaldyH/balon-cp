// Compares src/topics/z-function/code.cpp with brute force on small random inputs.
#include "../../src/topics/z-function/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    CHECK(zFunction("").empty());
    for (int it = 0; it < 30000; it++) {
        string s(rnd(1, 16), 'a');
        for (char &c : s) c += rnd(0, 1);
        vector<int> z = zFunction(s);
        CHECK(z.size() == s.size() && z[0] == 0);
        for (size_t i = 1; i < s.size(); i++) {
            size_t same = 0;
            while (i + same < s.size() && s[same] == s[i + same]) same++;
            CHECK(z[i] == int(same));
        }
    }
    CHECK(zFunction(string(1000000, 'a'))[1] == 999999);
    puts("30000 random words, one word with 10^6 letters");
}
