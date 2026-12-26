#include <bits/stdc++.h>
using namespace std;

// Largest sum of a subarray: try every start and every end. O(n^2).
long long slowBest(const vector<int> &a) {
    long long best = a[0];
    for (size_t l = 0; l < a.size(); l++) {
        long long sum = 0;
        for (size_t r = l; r < a.size(); r++) {
            sum += a[r]; // @inner
            best = max(best, sum);
        }
    }
    return best; // @slow
}

// The same answer in one pass: extend the best sum that ends here, or start again. O(n).
long long fastBest(const vector<int> &a) {
    long long best = a[0], sum = 0;
    for (int x : a) {
        sum = max<long long>(x, sum + x); // @once
        best = max(best, sum);
    }
    return best; // @end
}
