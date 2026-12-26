#include <bits/stdc++.h>
using namespace std;

// Sum of any range in O(1), after O(n) preparation.
struct PrefixSum {
    vector<long long> p; // p[i] = sum of the first i elements

    explicit PrefixSum(const vector<int> &a) : p(a.size() + 1) { // @zero
        for (size_t i = 0; i < a.size(); i++)
            p[i + 1] = p[i] + a[i]; // @build
    }

    // Sum of a[l..r], both ends included.
    long long sum(int l, int r) const {
        return p[r + 1] - p[l]; // @query
    }
};
