#include <bits/stdc++.h>
using namespace std;

// Splits 1..n into two groups with equal sums. Returns the first group, or nothing if impossible. O(n).
vector<int> halfGroup(int n) {
    long long total = (long long)n * (n + 1) / 2; // @total
    if (total % 2 == 1) return {}; // @odd
    long long need = total / 2; // @need
    vector<int> group;
    for (int k = n; k >= 1; k--) {
        if (k > need) continue; // @skip
        group.push_back(k); // @take
        need -= k;
    }
    return group; // @end
}
