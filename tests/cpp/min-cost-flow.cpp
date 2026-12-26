// Compares src/topics/min-cost-flow/code.cpp with brute force on small random inputs.
#include "../../src/topics/min-cost-flow/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    int back = 0;
    for (int it = 0; it < 15000; it++) {
        int n = rnd(2, 5), m = rnd(0, 6);
        MinCostFlow net(n);
        vector<array<int, 4>> edges(m);
        for (auto &[u, v, c, w] : edges) {
            u = rnd(0, n - 1), v = rnd(0, n - 1), c = rnd(0, 2);
            w = u < v ? rnd(-3, 9) : rnd(9, 20); // negative prices only where no cycle can be negative
            if (u > v) w += 9;
            net.addEdge(u, v, c, w);
        }
        // Tries every amount on every edge: price[f] = cheapest valid flow of f units.
        map<int, long long> price;
        vector<int> balance(n);
        function<void(int, long long)> fill = [&](int i, long long sum) {
            if (i == m) {
                for (int v = 1; v < n - 1; v++) if (balance[v]) return;
                if (balance[n - 1] < 0) return;
                auto [at, fresh] = price.insert({balance[n - 1], sum});
                if (!fresh) at->second = min(at->second, sum);
                return;
            }
            auto [u, v, c, w] = edges[i];
            for (int f = 0; f <= c; f++) {
                balance[u] -= f, balance[v] += f;
                fill(i + 1, sum + f * w);
                balance[u] += f, balance[v] -= f;
            }
        };
        fill(0, 0);
        int most = price.rbegin()->first, want = rnd(0, 5);
        MinCostFlow copy = net;
        auto [flow, cost] = net.run(0, n - 1);
        CHECK(flow == most && cost == price[most]);
        auto [some, paid] = copy.run(0, n - 1, want);
        CHECK(some == min(most, want) && paid == price[int(some)]);
        back += most > 2;
    }
    CHECK(back > 300);
    puts("15000 random networks against every flow, also with a limit on the amount");
}
