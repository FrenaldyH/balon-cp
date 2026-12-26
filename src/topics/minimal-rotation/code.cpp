#include <bits/stdc++.h>
using namespace std;

// Start of the smallest rotation of s, the first one if there are several. O(|s|).
int minRotation(const string &s) {
    int n = s.size(), i = 0, j = 1, k = 0; // @start
    while (i < n && j < n && k < n) { // rotations i and j share their first k letters
        char a = s[(i + k) % n], b = s[(j + k) % n];
        if (a == b) { k++; continue; } // @equal
        if (a > b) i += k + 1; // @dropi
        else j += k + 1; // @dropj
        if (i == j) j++; // @apart
        k = 0;
    }
    return min(i, j); // @end
}
