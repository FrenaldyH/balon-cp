#include <bits/stdc++.h>
using namespace std;

// Words over a..z. Node 0 is the root. Memory: 26 numbers for every letter ever added.
struct Trie {
    vector<array<int, 26>> next{{}}; // next[v][c] = child of v over letter c, or 0
    vector<int> pass{0}, ends{0};    // words that go through v, and words that stop at v
    void add(const string &s) { // O(|s|)
        int v = 0;
        pass[v]++; // @root
        for (char ch : s) {
            int u = next[v][ch - 'a'];
            if (!u) { // @new
                u = next[v][ch - 'a'] = next.size();
                next.push_back({}), pass.push_back(0), ends.push_back(0);
            }
            v = u, pass[v]++; // @go
        }
        ends[v]++; // @stop
    }
    // How many added words start with p. O(|p|).
    int count(const string &p) const {
        int v = 0;
        for (char ch : p) {
            v = next[v][ch - 'a']; // @walk
            if (!v) return 0; // @none
        }
        return pass[v]; // @end
    }
};
