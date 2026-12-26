#include <bits/stdc++.h>
using namespace std;

// First index i that has a partner on its left with a[partner] + a[i] == x.
// Returns {partner, i}, or {-1, -1}. O(n log n).
pair<int, int> findPair(const vector<int> &a, int x) {
    map<int, int> seen; // value -> last index with that value
    for (int i = 0; i < (int)a.size(); i++) {
        auto it = seen.find(x - a[i]); // @find
        if (it != seen.end()) return {it->second, i}; // @hit
        seen[a[i]] = i; // @insert
    }
    return {-1, -1}; // @end
}
