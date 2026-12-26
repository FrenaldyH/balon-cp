#include <bits/stdc++.h>
using namespace std;

struct Party {
    vector<vector<int>> adj; // neighbours of every node
    vector<int> w;           // value of every node

    // Best total in the subtree of u: {u is chosen, u is not chosen}.
    pair<long long, long long> solve(int u, int parent) {
        long long take = w[u], skip = 0; // @enter
        for (int v : adj[u]) {
            if (v == parent) continue;
            auto [childTake, childSkip] = solve(v, u);
            take += childSkip; // u is chosen, so v may not be // @take
            skip += max(childTake, childSkip); // v is free // @skip
        }
        return {take, skip}; // @leave
    }

    // Highest total without two connected nodes. O(n).
    long long best() {
        auto [take, skip] = solve(0, -1);
        return max(take, skip); // @end
    }
};
