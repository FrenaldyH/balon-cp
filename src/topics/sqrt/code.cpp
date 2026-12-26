#include <bits/stdc++.h>
using namespace std;

// Point update O(1), range sum O(sqrt n). 0-indexed, l and r are included.
struct Blocks {
    int n, b; // b: elements per block
    vector<long long> a, sum;
    Blocks(const vector<int> &v) : n(v.size()), b(ceil(sqrt(n))), a(v.begin(), v.end()), sum(n / b + 1) {
        for (int i = 0; i < n; i++) sum[i / b] += a[i]; // @build
    }
    void update(int p, long long x) {
        sum[p / b] += x - a[p]; // @update
        a[p] = x;
    }
    long long query(int l, int r) const {
        long long total = 0;
        while (l <= r) {
            if (l % b == 0 && l + b - 1 <= r) total += sum[l / b], l += b; // a whole block // @block
            else total += a[l++]; // @single
        }
        return total; // @end
    }
};
