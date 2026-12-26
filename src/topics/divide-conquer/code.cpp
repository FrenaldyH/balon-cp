#include <bits/stdc++.h>
using namespace std;

// Sorts a[l..r), r not included, and returns how many pairs i < j had a[i] > a[j]. O(n log n).
long long inversions(vector<int> &a, int l, int r) {
    if (r - l <= 1) return 0;
    int m = (l + r) / 2;
    long long count = inversions(a, l, m) + inversions(a, m, r); // @split
    vector<int> merged;
    int i = l, j = m;
    while (i < m || j < r) {
        if (j == r || (i < m && a[i] <= a[j])) {
            merged.push_back(a[i++]); // @left
        } else {
            count += m - i; // @right
            merged.push_back(a[j++]);
        }
    }
    copy(merged.begin(), merged.end(), a.begin() + l); // @copy
    return count; // @end
}
