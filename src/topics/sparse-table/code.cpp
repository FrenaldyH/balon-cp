#include <bits/stdc++.h>
using namespace std;

// Smallest value of any range. Preparation O(n log n), then O(1) per question.
struct SparseTable {
    vector<vector<int>> t; // t[k][i] = smallest of the 2^k elements that start at i
    SparseTable(const vector<int> &a) {
        t.push_back(a); // @base
        for (int k = 1; 1 << k <= (int)a.size(); k++) {
            t.emplace_back(a.size() - (1 << k) + 1); // @level
            for (int i = 0; i < (int)t[k].size(); i++)
                t[k][i] = min(t[k - 1][i], t[k - 1][i + (1 << (k - 1))]); // two halves // @join
        }
    }
    // Smallest of a[l..r], both ends included.
    int query(int l, int r) {
        int k = __lg(r - l + 1); // longest block that fits // @size
        return min(t[k][l], t[k][r - (1 << k) + 1]); // the two may overlap // @query
    }
};
