#include <bits/stdc++.h>
using namespace std;

// Sums of all subsets of a[lo..hi-1].
vector<long long> subsetSums(const vector<int> &a, int lo, int hi) {
    vector<long long> s{0}; // the empty subset // @empty
    for (int i = lo; i < hi; i++) {
        int old = s.size();
        for (int j = 0; j < old; j++) s.push_back(s[j] + a[i]); // without and with a[i] // @double
    }
    return s;
}

// Number of subsets of a whose sum is x. O(2^(n/2) * n) instead of O(2^n).
long long countSubsets(const vector<int> &a, long long x) {
    int half = a.size() / 2;
    auto left = subsetSums(a, 0, half), right = subsetSums(a, half, a.size());
    sort(right.begin(), right.end()); // @sort
    long long count = 0;
    for (long long s : left) {
        auto [from, to] = equal_range(right.begin(), right.end(), x - s); // @match
        count += to - from;
    }
    return count; // @end
}
