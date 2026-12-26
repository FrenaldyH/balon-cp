#include <bits/stdc++.h>
using namespace std;

// mu[d]: 0 if a square divides d, otherwise -1 for an odd number of primes and 1 for an even number. O(n)
vector<int> mobius(int n) {
    vector<int> mu(n + 1, 0), primes;
    vector<bool> composite(n + 1, false);
    if (n >= 1) mu[1] = 1;
    for (int i = 2; i <= n; i++) {
        if (!composite[i]) primes.push_back(i), mu[i] = -1;
        for (int p : primes) {
            if ((long long)i * p > n) break;
            composite[i * p] = true;
            if (i % p == 0) break; // p divides i * p twice, so mu stays 0 // @square
            mu[i * p] = -mu[i]; // one more prime // @prime
        }
    }
    return mu;
}

// Pairs (x, y) with 1 <= x <= n, 1 <= y <= m and gcd 1. `upTo[i]` = mu[1] + ... + mu[i]. O(sqrt(n) + sqrt(m))
long long coprimePairs(long long n, long long m, const vector<long long>& upTo) {
    long long total = 0;
    for (long long d = 1, last; d <= min(n, m); d = last + 1) {
        last = min(n / (n / d), m / (m / d)); // up to here both quotients stay the same
        total += (upTo[last] - upTo[d - 1]) * (n / d) * (m / d); // @add
    }
    return total; // @end
}

// Pairs i < j of a list with gcd 1. O(C log C), where C is the largest value.
long long coprimeAmong(const vector<int>& a) {
    int top = *max_element(a.begin(), a.end());
    vector<int> count(top + 1), mu = mobius(top);
    for (int x : a) count[x]++;
    long long total = 0;
    for (int d = 1; d <= top; d++) {
        long long multiples = 0;
        for (int x = d; x <= top; x += d) multiples += count[x];
        total += mu[d] * (multiples * (multiples - 1) / 2);
    }
    return total;
}
