#include <bits/stdc++.h>
using namespace std;

// Prefix sums that can change. Positions start at 1. O(log n) for each operation.
struct Fenwick {
    vector<long long> t; // t[i] = sum of the last (i & -i) elements up to i // @init
    Fenwick(int n) : t(n + 1) {}

    // a[i] += x
    void add(int i, long long x) { // @add
        for (; i < (int)t.size(); i += i & -i) t[i] += x; // @up
    }

    // a[1] + ... + a[i]
    long long sum(int i) { // @ask
        long long s = 0;
        for (; i > 0; i -= i & -i) s += t[i]; // @down
        return s; // @sum
    }
};
