#include <bits/stdc++.h>
using namespace std;

// z[i] = how many letters from position i on are equal to the start of s. z[0] stays 0. O(|s|).
vector<int> zFunction(const string &s) {
    int n = s.size();
    vector<int> z(n); // @start
    for (int i = 1, l = 0, r = 0; i < n; i++) { // [l, r) = the copy of the start that reaches furthest
        if (i < r) z[i] = min(r - i, z[i - l]); // @copy
        while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++; // @extend
        if (i + z[i] > r) l = i, r = i + z[i]; // @window
    }
    return z; // @end
}
