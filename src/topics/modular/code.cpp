#include <bits/stdc++.h>
using namespace std;

// a^b mod m, for m up to about 3 * 10^9. O(log b).
long long power(long long a, long long b, long long m) {
    long long r = 1 % m;
    a %= m; // @init
    while (b > 0) {
        if (b & 1) r = r * a % m; // this bit is part of the exponent // @take
        a = a * a % m; // a, a^2, a^4, a^8, ... // @square
        b >>= 1;
    }
    return r; // @end
}
