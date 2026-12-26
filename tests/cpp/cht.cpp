// Compares src/topics/cht/code.cpp with brute force on small random inputs.
#include "../../src/topics/cht/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 4000; it++) {
        int size = it % 2 ? 5 : 1000; // small numbers give equal slopes and triple crossings
        vector<Line> lines(rnd(1, 12));
        for (Line &l : lines) l = {rnd(-size, size), rnd(-size, size)};
        Envelope e(lines);
        LiChao tree(40);
        for (size_t i = 0; i < lines.size(); i++) {
            tree.add(lines[i]);
            int x = rnd(0, 39); // queries between the insertions
            long long low = LLONG_MAX;
            for (size_t j = 0; j <= i; j++) low = min(low, lines[j].at(x));
            CHECK(tree.query(x) == low);
        }
        for (int x = -40; x <= 40; x++) {
            long long low = LLONG_MAX;
            for (Line l : lines) low = min(low, l.at(x));
            CHECK(e.query(x) == low);
        }
        // Every line that is kept must win alone somewhere, so removing it changes the envelope.
        for (size_t i = 1; i + 1 < e.hull.size(); i++) {
            Line a = e.hull[i - 1], b = e.hull[i], c = e.hull[i + 1];
            CHECK(!Envelope::useless(a, b, c) && a.m > b.m && b.m > c.m);
        }
    }
    long long M = 1000000000, B = 1000000000000000000; // products of differences pass 64 bits
    Envelope big({{M, -B}, {0, 0}, {-M, B}});
    CHECK(big.query(0) == -B && big.query(M) == -M * M + B);
    puts("4000 random sets of lines against trying every line, both structures");
}
