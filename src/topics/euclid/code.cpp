#include <bits/stdc++.h>
using namespace std;

// Greatest common divisor g of a and b, and x, y with a*x + b*y = g. O(log min(a, b)).
long long extgcd(long long a, long long b, long long &x, long long &y) { // @start
    if (b == 0) {
        x = 1, y = 0; // a*1 + 0*0 = a // @base
        return a;
    }
    long long p, q;
    long long g = extgcd(b, a % b, p, q); // same divisors, smaller numbers // @divide
    x = q, y = p - a / b * q; // @back
    return g; // @end
}
