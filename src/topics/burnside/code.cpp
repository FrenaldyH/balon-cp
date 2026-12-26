#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1e9 + 7;

long long power(long long a, long long b) {
    long long r = 1;
    for (a %= MOD; b; b >>= 1, a = a * a % MOD)
        if (b & 1) r = r * a % MOD;
    return r;
}

// Necklaces with n beads in k colours. Two are the same if a rotation turns one into the other. O(n log n).
long long necklaces(int n, long long k) {
    long long sum = 0; // @start
    for (int r = 0; r < n; r++) {
        int groups = std::gcd(r, n); // beads that must share a colour form one group; gcd(0, n) = n // @rotate
        sum = (sum + power(k, groups)) % MOD; // colourings this rotation does not change // @fixed
    }
    return sum * power(n, MOD - 2) % MOD; // average over all rotations // @end
}
