#include <bits/stdc++.h>
using namespace std;

// Keeps at most 60 numbers whose XORs are exactly the XORs of everything added so far.
struct XorBasis {
    array<long long, 60> b{}; // b[i] has i as its highest bit, or is 0
    int size = 0;
    // Returns false when x was already a XOR of older numbers. O(60).
    bool add(long long x) { // @take
        for (int i = 59; i >= 0; i--) {
            if (!(x >> i & 1)) continue;
            if (!b[i]) { b[i] = x, size++; return true; } // @put
            x ^= b[i]; // removes bit i, and may change the lower ones // @reduce
        }
        return false; // @zero
    }
    // Largest XOR of some of the numbers. O(60).
    long long best() const {
        long long x = 0; // @begin
        for (int i = 59; i >= 0; i--) x = max(x, x ^ b[i]); // @best
        return x; // @end
    }
    // Every reachable value can be made in the same number of ways: 2^(n - size).
    long long distinct() const { return 1LL << size; }
};
