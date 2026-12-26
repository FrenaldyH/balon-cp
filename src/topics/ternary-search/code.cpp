#include <bits/stdc++.h>
using namespace std;

// Lowest value of f on lo..hi. f must fall, then rise. O(log(hi - lo)) calls.
long long lowest(long long lo, long long hi, function<long long(long long)> f) { // @start
    while (hi - lo > 2) {
        long long a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; // @split
        if (f(a) <= f(b)) hi = b; // the lowest point is not right of b // @right
        else lo = a; // the lowest point is not left of a // @left
    }
    long long best = f(lo);
    for (long long x = lo + 1; x <= hi; x++) best = min(best, f(x)); // @end
    return best;
}
