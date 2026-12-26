#include <bits/stdc++.h>
using namespace std;

// isPrime[x] for every x in [0, n]. O(n log log n) time, O(n) memory.
vector<bool> sieve(int n) {
    vector<bool> isPrime(n + 1, true);
    isPrime[0] = false;
    if (n >= 1) isPrime[1] = false; // @init
    for (int p = 2; (long long)p * p <= n; p++) { // @loop
        if (!isPrime[p]) continue; // @skip
        for (long long m = (long long)p * p; m <= n; m += p) isPrime[m] = false; // @mark
    }
    return isPrime; // @end
}
