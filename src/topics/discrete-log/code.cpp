#include <bits/stdc++.h>
using namespace std;

// Smallest x >= 0 with a^x = b (mod m), -1 if there is none. a and m must be coprime. O(sqrt m).
long long discreteLog(long long a, long long b, long long m) {
    a %= m, b %= m;
    if (b == 1 % m) return 0; // @zero
    long long k = sqrt(m) + 1;
    unordered_map<long long, long long> baby; // value of b * a^j -> largest such j
    long long cur = b, giant = 1;
    for (long long j = 0; j < k; j++) {
        baby[cur] = j; // @baby
        cur = cur * a % m;
        giant = giant * a % m; // becomes a^k // @giant
    }
    cur = 1;
    for (long long i = 1; i <= k; i++) {
        cur = cur * giant % m; // a^(i*k) // @step
        if (baby.count(cur)) return i * k - baby[cur]; // a^(i*k) = b * a^j // @found
    }
    return -1; // @none
}
