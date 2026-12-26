#include <bits/stdc++.h>
using namespace std;

// How many parts are needed if no part may have a sum above `limit`.
int partsNeeded(const vector<int> &a, long long limit) {
    int parts = 1;
    long long sum = 0;
    for (int x : a) {
        if (sum + x > limit) parts++, sum = 0;
        sum += x;
    }
    return parts; // @check
}

// Cuts a into at most k parts so that the largest sum is as small as possible. O(n log(sum)).
long long smallestLimit(const vector<int> &a, int k) {
    long long lo = *max_element(a.begin(), a.end()); // @bounds
    long long hi = accumulate(a.begin(), a.end(), 0LL);
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (partsNeeded(a, mid) <= k)
            hi = mid; // @enough
        else
            lo = mid + 1; // @short
    }
    return lo; // @end
}
