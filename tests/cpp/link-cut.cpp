// Compares src/topics/link-cut/code.cpp with brute force on small random inputs.
#include "../../src/topics/link-cut/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    int links = 0, cuts = 0, sums = 0;
    for (int it = 0; it < 3000; it++) {
        int n = rnd(1, 9);
        vector<long long> value(n);
        for (long long& x : value) x = rnd(-9, 9);
        LinkCut tree(value);
        set<pair<int, int>> edges;
        // Sum of the path from u to `goal`, by plain search. Empty when they are not connected.
        function<optional<long long>(int, int, int)> path = [&](int u, int from, int goal) -> optional<long long> {
            if (u == goal) return value[u - 1];
            for (int v = 1; v <= n; v++)
                if (v != from && edges.count(minmax(u, v)))
                    if (auto rest = path(v, u, goal)) return *rest + value[u - 1];
            return {};
        };
        for (int q = 0; q < 60; q++) {
            int u = rnd(1, n), v = rnd(1, n), kind = rnd(0, 4);
            bool joined = path(u, 0, v).has_value();
            pair<int, int> e = minmax(u, v);
            if (kind <= 1 && u != v) {
                CHECK(tree.link(u, v) == !joined);
                if (!joined) edges.insert(e), links++;
            }
            if (kind == 2 && u != v) {
                bool there = edges.erase(e);
                CHECK(tree.cut(u, v) == there);
                cuts += there;
            }
            if (kind == 3) tree.setValue(u, q), value[u - 1] = q;
            if (kind == 4) {
                CHECK((tree.findRoot(u) == tree.findRoot(v)) == joined);
                if (joined) CHECK(tree.pathSum(u, v) == *path(u, 0, v));
                sums += joined;
            }
        }
    }
    CHECK(links > 1000 && cuts > 1000 && sums > 1000);
    int n = 100000;
    LinkCut line(vector<long long>(n, 1)); // a path is the worst shape for a plain tree
    for (int v = 2; v <= n; v++) line.link(v, v - 1);
    for (int q = 0; q < 100000; q++) {
        int u = rnd(1, n), v = rnd(1, n);
        CHECK(line.pathSum(u, v) == abs(u - v) + 1);
    }
    puts("3000 random forests: link, cut, change and path sums against plain search, and n = 100000");
}
