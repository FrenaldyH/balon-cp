#include <bits/stdc++.h>
using namespace std;

struct Update {
    int l, r, v; // add v to a[l..r], both ends included
};

// Final array after all updates, starting from zeros. O(n + updates).
vector<long long> applyAll(int n, const vector<Update> &updates) {
    vector<long long> d(n + 1); // d[i] = how much a[i] differs from a[i - 1]
    for (auto [l, r, v] : updates) {
        d[l] += v; // @open
        d[r + 1] -= v; // @close
    }
    for (int i = 1; i < n; i++)
        d[i] += d[i - 1]; // @sum
    d.pop_back();
    return d; // @end
}
