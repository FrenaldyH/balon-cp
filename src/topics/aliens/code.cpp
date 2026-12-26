#include <bits/stdc++.h>
using namespace std;

// Every segment costs `fee`, their number is free. Returns the best value and the fewest segments that reach it.
pair<long long, int> withFee(const vector<long long>& a, long long fee) {
    // Pairs compare by value first. The count is stored negative, so a tie prefers fewer segments.
    pair<long long, int> closed{0, 0}, open{LLONG_MIN / 2, 0};
    for (long long x : a) {
        open = max(open, {closed.first - fee, closed.second - 1}); // go on, or start here and pay
        open.first += x;
        closed = max(closed, open);
    }
    return {closed.first, -closed.second};
}

// Largest total of at most k disjoint runs of neighbours. O(n log sum)
long long maxTotal(const vector<long long>& a, int k) {
    long long lo = 0, hi = 0;
    for (long long x : a) hi += max(x, 0LL); // with this fee no segment is worth it // @range
    while (lo < hi) {
        long long fee = (lo + hi) / 2; // @try
        if (withFee(a, fee).second <= k) hi = fee; // few enough, maybe a lower fee works too // @enough
        else lo = fee + 1; // too many // @raise
    }
    return withFee(a, lo).first + lo * k; // give the fees back // @end
}
