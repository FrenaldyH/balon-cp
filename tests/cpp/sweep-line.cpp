// Compares src/topics/sweep-line/code.cpp with brute force on small random inputs.
#include "../../src/topics/sweep-line/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    int found = 0;
    for (int it = 0; it < 60000; it++) {
        int size = it % 3 == 0 ? 6 : 40, reach = it % 2 ? 4 : 12;
        vector<Segment> s(rnd(1, 9));
        for (Segment &t : s) { // vertical ones, single points and shared ends all happen
            t.p = {rnd(0, size), rnd(0, size)};
            t.q = {t.p.first + rnd(-reach, reach), t.p.second + rnd(-reach, reach)};
            t.id = -1;
        }
        bool any = false;
        auto ordered = s;
        for (Segment &t : ordered) if (t.p > t.q) swap(t.p, t.q);
        for (size_t i = 0; i < s.size(); i++) for (size_t j = 0; j < i; j++) any |= touch(ordered[i], ordered[j]);
        auto [a, b] = findTouching(s);
        CHECK(any == (a >= 0));
        CHECK(!any || (a != b && touch(ordered[a], ordered[b])));
        found += any;
    }
    CHECK(found > 10000 && found < 50000);
    vector<Segment> many; // 50000 long parallel segments: comparing all pairs would be 10^9 checks
    for (int i = 0; i < 50000; i++) many.push_back({{i, 2 * i}, {i + 1000000, 2 * i}, 0});
    CHECK(findTouching(many).first == -1);
    puts("60000 random sets of segments against every pair, and 50000 parallel ones");
}
