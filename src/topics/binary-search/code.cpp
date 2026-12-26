#include <bits/stdc++.h>
using namespace std;

// Index of the first element >= x in a sorted array, or n if there is none. O(log n).
int lowerBound(const vector<int> &a, int x) {
    int l = -1, r = a.size(); // a[l] < x and a[r] >= x always hold, as if a[-1] = -inf and a[n] = +inf
    while (r - l > 1) { // @loop
        int m = l + (r - l) / 2; // @mid
        if (a[m] < x) l = m; // @right
        else r = m; // @left
    }
    return r; // @end
}
