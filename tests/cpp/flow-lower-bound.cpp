// Compares src/topics/flow-lower-bound/code.cpp with brute force on small random inputs.
#include "../../src/topics/flow-lower-bound/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    int possible = 0, impossible = 0;
    for (int it = 0; it < 15000; it++) {
        int n = rnd(2, 5), m = rnd(0, 6);
        BoundedFlow net(n);
        vector<array<int, 4>> edges(m);
        for (auto &[u, v, lo, hi] : edges) {
            u = rnd(0, n - 1), v = rnd(0, n - 1), lo = rnd(0, 3) ? 0 : 1, hi = lo + rnd(0, 2);
            net.addEdge(u, v, lo, hi);
        }
        // Tries every amount on every edge.
        int best = INT_MIN;
        vector<int> balance(n);
        function<void(int)> fill = [&](int i) {
            if (i == m) {
                for (int v = 1; v < n - 1; v++) if (balance[v]) return;
                best = max(best, balance[n - 1]);
                return;
            }
            auto [u, v, lo, hi] = edges[i];
            for (int f = lo; f <= hi; f++) {
                balance[u] -= f, balance[v] += f;
                fill(i + 1);
                balance[u] += f, balance[v] -= f;
            }
        };
        fill(0);
        long long got = net.maxFlow(0, n - 1);
        // A forced flow from t to s only gives a negative total, which this code does not count as valid.
        if (best < 0) {
            impossible++;
            CHECK(got == -1);
            continue;
        }
        possible++;
        CHECK(got == best);
        vector<long long> sum(n);
        for (int i = 0; i < m; i++) {
            auto [u, v, lo, hi] = edges[i];
            CHECK(net.on(i) >= lo && net.on(i) <= hi);
            sum[u] -= net.on(i), sum[v] += net.on(i);
        }
        CHECK(sum[n - 1] == best && sum[0] == -best);
        for (int v = 1; v < n - 1; v++) CHECK(sum[v] == 0);
    }
    CHECK(possible > 2000 && impossible > 2000);
    puts("15000 random networks with bounds against every flow");
}
