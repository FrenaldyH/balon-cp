#include <bits/stdc++.h>
using namespace std;

// Returns F with F[mask] = sum of f[sub] over all sub that are subsets of mask.
// f has 2^k values. O(k * 2^k).
vector<long long> subsetSums(vector<long long> f, int k) {
    for (int b = 0; b < k; b++) // from now on bit b may also be left out // @bit
        for (int mask = 0; mask < 1 << k; mask++)
            if (mask >> b & 1) f[mask] += f[mask ^ (1 << b)]; // @add
    return f; // @end
}
