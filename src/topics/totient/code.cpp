#include <bits/stdc++.h>
using namespace std;

// How many of 1..n share no divisor above 1 with n. O(√n).
long long phi(long long n) {
    long long left = n; // @start
    for (long long p = 2; p * p <= n; p++) {
        if (n % p) continue; // @skip
        while (n % p == 0) n /= p; // @divide
        left -= left / p; // one in every p of the remaining numbers is a multiple of p // @cut
    }
    if (n > 1) left -= left / n; // what is left of n is one last prime // @last
    return left; // @end
}

// phi of every number up to n. O(n log log n).
vector<int> phiTable(int n) {
    vector<int> f(n + 1);
    iota(f.begin(), f.end(), 0);
    for (int p = 2; p <= n; p++)
        if (f[p] == p) // untouched, so p is prime
            for (int x = p; x <= n; x += p) f[x] -= f[x] / p;
    return f;
}
