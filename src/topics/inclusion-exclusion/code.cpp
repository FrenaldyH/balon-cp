#include <bits/stdc++.h>
using namespace std;

// How many numbers from 1 to n are divisible by at least one of d? O(2^k * k), for n and d up to 10^9.
long long divisibleByAny(long long n, const vector<long long> &d) {
    int k = d.size();
    long long total = 0; // @start
    for (int pick = 1; pick < 1 << k; pick++) {
        long long l = 1;
        for (int i = 0; i < k && l <= n; i++) // stops once l > n, so l never overflows
            if (pick >> i & 1) l = lcm(l, d[i]);
        long long count = n / l; // divisible by all that were picked // @count
        total += __builtin_popcount(pick) % 2 ? count : -count; // odd: add, even: subtract // @add
    }
    return total; // @end
}
