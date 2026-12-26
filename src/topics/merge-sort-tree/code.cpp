#include <bits/stdc++.h>
using namespace std;

// Counts the values below x in a range. Building O(n log n), each question O(log^2 n).
struct MergeSortTree {
    int n;
    vector<vector<int>> t; // t[i] = all values of the block of node i, sorted
    MergeSortTree(const vector<int> &a) : n(a.size()), t(2 * n) {
        for (int i = 0; i < n; i++) t[n + i] = {a[i]}; // @leaf
        for (int i = n - 1; i > 0; i--) {
            auto &x = t[2 * i], &y = t[2 * i + 1];
            merge(x.begin(), x.end(), y.begin(), y.end(), back_inserter(t[i])); // @build
        }
    }
    // How many of a[l..r-1] are smaller than x?
    int below(int l, int r, int x) { // @ask
        int count = 0;
        auto add = [&](int i) { count += lower_bound(t[i].begin(), t[i].end(), x) - t[i].begin(); }; // @add
        for (l += n, r += n; l < r; l /= 2, r /= 2) {
            if (l & 1) add(l++);
            if (r & 1) add(--r);
        }
        return count; // @end
    }
};
