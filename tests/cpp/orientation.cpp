// Compares src/topics/orientation/code.cpp with brute force on small random inputs.
#include "../../src/topics/orientation/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 20000; it++) {
        int size = it % 2 ? 4 : 1000;
        auto point = [&] { return Point(rnd(-size, size), rnd(-size, size)); };
        Point a = point(), b = point(), p = point();
        // The same question answered with angles.
        double turn = atan2(p.second - a.second, p.first - a.first) - atan2(b.second - a.second, b.first - a.first);
        double s = p == a || a == b ? 0 : sin(turn);
        long long c = cross(a, b, p);
        CHECK(fabs(s) < 1e-9 ? c == 0 : (s > 0) == (c > 0));
        CHECK(c == -cross(b, a, p) && c == cross(b, p, a));

        vector<Point> dirs;
        for (int k = rnd(0, 10); k > 0; k--) if (Point q = point(); q != Point(0, 0)) dirs.push_back(q);
        sortByAngle(dirs);
        for (size_t i = 1; i < dirs.size(); i++)
            CHECK(atan2(dirs[i - 1].second, dirs[i - 1].first) <= atan2(dirs[i].second, dirs[i].first) + 1e-12);
    }
    long long M = 1000000000;
    CHECK(cross({-M, -M}, {M, M}, {M, M - 1}) < 0 && cross({-M, -M}, {M, M}, {0, 0}) == 0);
    puts("20000 random triples and direction lists against atan2, and coordinates up to 10^9");
}
