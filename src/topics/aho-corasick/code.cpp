#include <bits/stdc++.h>
using namespace std;

// Many patterns over a..z, searched in one pass. Call add for all patterns, then build once. O(26 * letters).
struct AhoCorasick {
    vector<array<int, 26>> next{{}};
    vector<int> link{0}, hits{0}; // link = longest proper suffix that is in the trie; hits = patterns that end here
    void add(const string &s) {
        int v = 0;
        for (char ch : s) {
            int u = next[v][ch - 'a'];
            if (!u) {
                u = next[v][ch - 'a'] = next.size();
                next.push_back({}), link.push_back(0), hits.push_back(0);
            }
            v = u;
        }
        hits[v]++; // @add
    }
    void build() {
        queue<int> q;
        for (int v : next[0]) if (v) q.push(v); // @first
        while (!q.empty()) {
            int v = q.front();
            q.pop();
            hits[v] += hits[link[v]]; // a suffix that is a pattern ends here too
            for (int c = 0; c < 26; c++) {
                int u = next[v][c], other = next[link[v]][c]; // @look
                if (u) link[u] = other, q.push(u); // @link
                else next[v][c] = other; // no child: go where the link would go
            }
        }
    }
    // Occurrences of all patterns in t, overlaps included. O(|t|).
    long long count(const string &t) const {
        long long total = 0;
        int v = 0; // @begin
        for (char ch : t) v = next[v][ch - 'a'], total += hits[v]; // @walk
        return total; // @end
    }
};
