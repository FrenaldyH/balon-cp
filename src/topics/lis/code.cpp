#include <bits/stdc++.h>
using namespace std;

// Length of the longest strictly increasing subsequence. O(n log n).
int lis(const vector<int> &a) {
    vector<int> tail; // tail[k] = smallest last element of an increasing subsequence of length k + 1 // @init
    for (int x : a) {
        auto it = lower_bound(tail.begin(), tail.end(), x); // first tail >= x // @find
        if (it == tail.end()) tail.push_back(x); // longer than anything so far // @append
        else *it = x; // same length, smaller end // @replace
    }
    return tail.size(); // @end
}
