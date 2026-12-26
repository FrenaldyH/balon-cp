#include <bits/stdc++.h>
using namespace std;

// Smallest automaton that accepts every substring of s, a..z. At most 2|s| states. O(26 |s|).
// A state holds substrings that end at the same places. len = its longest one, link = where shorter suffixes live.
struct SuffixAutomaton {
    struct State { int len, link; array<int, 26> next; };
    vector<State> st{{0, -1, {}}}; // state 0 = the empty string; next = 0 means no arrow // @begin
    int last = 0;
    void add(char ch) {
        int c = ch - 'a', p = last, cur = st.size();
        st.push_back({st[last].len + 1, 0, {}}); // @new
        last = cur;
        for (; p != -1 && !st[p].next[c]; p = st[p].link) st[p].next[c] = cur; // @arrows
        if (p == -1) return; // @root
        int q = st[p].next[c];
        if (st[q].len == st[p].len + 1) { st[cur].link = q; return; } // @link
        int copy = st.size(); // q also holds longer strings that do not end here: split it
        State half{st[p].len + 1, st[q].link, st[q].next};
        st.push_back(half); // @copy
        st[q].link = st[cur].link = copy;
        for (; p != -1 && st[p].next[c] == q; p = st[p].link) st[p].next[c] = copy; // @redirect
    }
    // Different non-empty substrings: each state holds len - len(link) of them.
    long long distinct() const {
        long long total = 0;
        for (size_t v = 1; v < st.size(); v++) total += st[v].len - st[st[v].link].len; // @end
        return total;
    }
};
