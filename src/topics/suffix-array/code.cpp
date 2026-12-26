#include <bits/stdc++.h>
using namespace std;

// Starts of all suffixes of s in dictionary order. s must not be empty. O(n log² n).
vector<int> suffixArray(const string &s) {
    int n = s.size();
    vector<int> sa(n), order(s.begin(), s.end()), next(n);
    iota(sa.begin(), sa.end(), 0);
    for (int half = 0;; half = max(1, 2 * half)) { // order[i] is right for the first `half` letters of suffix i
        auto key = [&](int i) { return pair(order[i], half && i + half < n ? order[i + half] : -1); }; // @key
        sort(sa.begin(), sa.end(), [&](int a, int b) { return key(a) < key(b); }); // @sort
        next[sa[0]] = 0;
        for (int i = 1; i < n; i++) next[sa[i]] = next[sa[i - 1]] + (key(sa[i - 1]) < key(sa[i])); // @rank
        order = next;
        if (order[sa[n - 1]] == n - 1) return sa; // @done
    }
}

// lcp[i] = letters that suffixes sa[i] and sa[i + 1] have in common at the start (Kasai). O(n).
vector<int> lcpArray(const string &s, const vector<int> &sa) {
    int n = s.size();
    vector<int> pos(n), lcp(n - 1);
    for (int i = 0; i < n; i++) pos[sa[i]] = i;
    for (int i = 0, h = 0; i < n; i++) { // from suffix i to i + 1 at most one common letter is lost
        if (pos[i] == n - 1) { h = 0; continue; }
        int j = sa[pos[i] + 1];
        while (max(i, j) + h < n && s[i + h] == s[j + h]) h++;
        lcp[pos[i]] = h; // @lcp
        h = max(0, h - 1);
    }
    return lcp;
}

// Different substrings: all of them, minus those that the previous suffix already had.
long long distinctSubstrings(const string &s) {
    long long n = s.size(), total = n * (n + 1) / 2;
    for (int x : lcpArray(s, suffixArray(s))) total -= x; // @end
    return total;
}
