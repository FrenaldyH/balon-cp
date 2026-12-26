#include <bits/stdc++.h>
using namespace std;

const int MOD = 1e9 + 7;

// How many numbers from 1 to N have a digit sum divisible by D. N may have thousands of digits. O(10 |N| D).
int countMultiples(const string &N, int D) {
    vector<long long> loose(D, 0); // prefixes already smaller than N, by digit sum mod D
    int tight = 0; // digit sum mod D of the one prefix equal to N // @init
    for (char c : N) {
        int x = c - '0';
        vector<long long> next(D, 0); // @digit
        for (int r = 0; r < D; r++)
            for (int d = 0; d <= 9; d++) (next[(r + d) % D] += loose[r]) %= MOD; // any digit // @loose
        for (int d = 0; d < x; d++) next[(tight + d) % D]++; // a smaller digit: free from now on // @leave
        tight = (tight + x) % D; // the same digit: still equal to N // @stay
        loose = next;
    }
    return (loose[0] + (tight == 0) - 1 + MOD) % MOD; // minus the number 0 // @end
}
