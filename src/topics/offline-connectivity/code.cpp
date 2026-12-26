#include <bits/stdc++.h>
using namespace std;

// DSU that can take back its last unions. No path compression: it would change too much to undo.
struct RollbackDSU {
    vector<int> parent, size, joined; // joined: roots that lost their place, in order
    int parts;
    RollbackDSU(int n) : parent(n), size(n, 1), parts(n) { iota(parent.begin(), parent.end(), 0); }
    int find(int v) const {
        while (parent[v] != v) v = parent[v];
        return v;
    }
    void unite(int a, int b) {
        a = find(a), b = find(b);
        if (a == b) return;
        if (size[a] < size[b]) swap(a, b);
        parent[b] = a, size[a] += size[b];
        joined.push_back(b), parts--;
    }
    void undo(size_t keep) { // back to the moment when `keep` unions were done
        while (joined.size() > keep) {
            int b = joined.back();
            joined.pop_back();
            size[parent[b]] -= size[b], parent[b] = b, parts++;
        }
    }
};

// Number of components after each toggle: an edge that is absent appears, one that is present disappears.
// O(q log q log n)
struct OfflineConnectivity {
    int times;
    vector<vector<pair<int, int>>> edges; // for each node of the tree over time: edges alive in all of it
    RollbackDSU dsu;
    vector<int> answer;

    OfflineConnectivity(int n, const vector<pair<int, int>>& toggles) : times(toggles.size()), edges(4 * times + 4), dsu(n), answer(times) {
        map<pair<int, int>, int> since;
        for (int i = 0; i < times; i++) {
            pair<int, int> e = minmax(toggles[i].first, toggles[i].second);
            auto it = since.find(e);
            if (it == since.end()) since[e] = i;
            else place(1, 0, times - 1, it->second, i - 1, e), since.erase(it); // @place
        }
        for (auto& [e, from] : since) place(1, 0, times - 1, from, times - 1, e); // never removed // @rest
        if (times) walk(1, 0, times - 1); // @walk
    }

private:
    // Splits the lifetime l..r into O(log q) nodes, like a range update.
    void place(int v, int lo, int hi, int l, int r, pair<int, int> e) {
        if (r < lo || hi < l) return;
        if (l <= lo && hi <= r) return edges[v].push_back(e);
        int mid = (lo + hi) / 2;
        place(2 * v, lo, mid, l, r, e), place(2 * v + 1, mid + 1, hi, l, r, e);
    }
    void walk(int v, int lo, int hi) {
        size_t keep = dsu.joined.size();
        for (auto [a, b] : edges[v]) dsu.unite(a, b); // @unite
        if (lo == hi) answer[lo] = dsu.parts; // @answer
        else {
            int mid = (lo + hi) / 2;
            walk(2 * v, lo, mid), walk(2 * v + 1, mid + 1, hi);
        }
        dsu.undo(keep); // leave the node as if we had never been here // @undo
    }
};
