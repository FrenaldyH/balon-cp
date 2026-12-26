// Compares src/topics/offline-connectivity/code.cpp with brute force on small random inputs.
#include "../../src/topics/offline-connectivity/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 6000; it++) {
        int n = rnd(2, 8);
        vector<pair<int, int>> toggles(rnd(1, 25));
        for (auto& [a, b] : toggles)
            do a = rnd(0, n - 1), b = rnd(0, n - 1);
            while (a == b);
        OfflineConnectivity solver(n, toggles);
        CHECK(solver.dsu.parts == n && solver.dsu.joined.empty()); // everything was undone
        set<pair<int, int>> now;
        for (size_t i = 0; i < toggles.size(); i++) {
            pair<int, int> e = minmax(toggles[i].first, toggles[i].second);
            if (!now.erase(e)) now.insert(e);
            vector<int> name(n);
            iota(name.begin(), name.end(), 0);
            for (int round = 0; round < n; round++)
                for (auto [a, b] : now) name[a] = name[b] = min(name[a], name[b]);
            CHECK(solver.answer[i] == (int)set<int>(name.begin(), name.end()).size());
        }
    }
    int n = 50000;
    vector<pair<int, int>> toggles;
    for (int i = 0; i + 1 < n; i++) toggles.push_back({i, i + 1});
    for (int i = 0; i + 1 < n; i++) toggles.push_back({i + 1, i});
    OfflineConnectivity big(n, toggles);
    CHECK(big.answer[n - 2] == 1 && big.answer.back() == n);
    CHECK(OfflineConnectivity(3, {}).answer.empty());
    puts("6000 random histories against recounting after every toggle, and 100000 toggles");
}
