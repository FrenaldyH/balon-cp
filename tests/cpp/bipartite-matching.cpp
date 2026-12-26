// Compares src/topics/bipartite-matching/code.cpp with brute force on small random inputs.
#include "../../src/topics/bipartite-matching/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 20000; it++) {
        int left = rnd(0, 7), right = rnd(1, 7);
        vector<vector<int>> can(left);
        for (int m = left ? rnd(0, 16) : 0; m > 0; m--) can[rnd(0, left - 1)].push_back(rnd(0, right - 1));
        // best[mask] = most pairs that use only the jobs in mask, person by person.
        vector<int> best(1 << right);
        for (int u = 0; u < left; u++) {
            vector<int> next = best;
            for (int mask = 0; mask < 1 << right; mask++)
                for (int v : can[u]) if (mask >> v & 1) next[mask] = max(next[mask], best[mask ^ (1 << v)] + 1);
            best = next;
        }
        vector<int> owner;
        int pairs = matching(can, right, owner);
        CHECK(pairs == best[(1 << right) - 1]);
        set<int> people;
        for (int v = 0; v < right; v++) {
            if (owner[v] < 0) continue;
            CHECK(count(can[owner[v]].begin(), can[owner[v]].end(), v) > 0);
            CHECK(people.insert(owner[v]).second);
        }
        CHECK(int(people.size()) == pairs);
    }
    puts("20000 random groups against a search over all sets of jobs");
}
