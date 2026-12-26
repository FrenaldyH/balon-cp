#include <bits/stdc++.h>
using namespace std;

// One node for every different palindrome in s, a..z. O(26 |s|).
struct PalindromicTree {
    // len = length, link = longest shorter palindrome at its end, count = see occurrences()
    struct Node { int len, link; long long count; array<int, 26> next; };
    vector<Node> t{{-1, 0, 0, {}}, {0, 0, 0, {}}}; // node 0 has length -1, so that x around it gives "x"; node 1 is empty
    string s; // @start
    int last = 1; // longest palindrome at the end of s
    // Shortens palindrome v, which ends just before the last letter, until that letter is on both sides.
    int fit(int v) const {
        int i = s.size() - 1;
        while (i - t[v].len - 1 < 0 || s[i - t[v].len - 1] != s[i]) v = t[v].link;
        return v;
    }
    void add(char ch) {
        s += ch;
        int c = ch - 'a', v = fit(last); // @fit
        if (!t[v].next[c]) {
            int len = t[v].len + 2, link = len == 1 ? 1 : t[fit(t[v].link)].next[c]; // @new
            t[v].next[c] = t.size();
            t.push_back({len, link, 0, {}});
        }
        last = t[v].next[c]; // @old
        t[last].count++;
    }
    int distinct() const { return t.size() - 2; } // @end
    // After the last letter: how often each palindrome occurs. Call once.
    void occurrences() {
        for (int v = t.size() - 1; v > 1; v--) t[t[v].link].count += t[v].count;
    }
};
