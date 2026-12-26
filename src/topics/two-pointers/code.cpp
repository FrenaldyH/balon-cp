#include <bits/stdc++.h>
using namespace std;

// Number of pairs i < j with a[i] + a[j] <= x. O(n log n), and O(n) after sorting.
long long countPairs(vector<int> a, int x) {
    sort(a.begin(), a.end()); // @sort
    long long count = 0;
    int l = 0, r = (int)a.size() - 1;
    while (l < r) {
        if ((long long)a[l] + a[r] <= x) { // @check
            count += r - l; // @left
            l++;
        } else {
            r--; // @right
        }
    }
    return count; // @end
}
