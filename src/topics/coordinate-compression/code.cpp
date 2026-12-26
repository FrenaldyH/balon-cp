#include <bits/stdc++.h>
using namespace std;

// Replaces every value by its rank among the distinct values, counted from 0. O(n log n).
vector<int> compress(const vector<int> &a) {
    vector<int> s = a; // @copy
    sort(s.begin(), s.end()); // @sort
    s.erase(unique(s.begin(), s.end()), s.end()); // @unique
    vector<int> ranks;
    for (int x : a)
        ranks.push_back(lower_bound(s.begin(), s.end(), x) - s.begin()); // @rank
    return ranks; // @end
}
