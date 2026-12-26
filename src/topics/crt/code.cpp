#include <bits/stdc++.h>
using namespace std;

// x = r (mod m), as one object.
struct Rule {
    long long r, m;
};

// Inverse of a modulo m, for coprime a and m.
long long inverse(long long a, long long m) {
    long long x = 1, y = 0, s = m;
    while (s) {
        long long q = a / s;
        a -= q * s, swap(a, s);
        x -= q * y, swap(x, y);
    }
    return (x % m + m) % m;
}

// Joins two rules into one, {0, 0} if they contradict each other. O(log m).
Rule join(Rule a, Rule b) {
    long long g = std::gcd(a.m, b.m);
    if ((b.r - a.r) % g != 0) return {0, 0}; // @clash
    long long n = b.m / g;
    long long jumps = ((b.r - a.r) / g % n + n) % n * inverse(a.m / g % n, n) % n; // jumps of a.m from a.r // @jump
    return {a.r + a.m * jumps, a.m * n}; // the new modulus is the lcm // @join
}
