#include <bits/stdc++.h>
using namespace std;

// Number of different colours in every subtree. Nodes 1..n, root 1.
// parent[v] < v for v >= 2, so counting down from n visits children before parents. O(n log^2 n).
vector<int> coloursBelow(const vector<int> &parent, const vector<int> &colour) {
    int n = parent.size() - 1;
    vector<set<int>> bag(n + 1);
    vector<int> ans(n + 1);
    for (int v = 1; v <= n; v++) bag[v] = {colour[v]}; // @start
    for (int v = n; v >= 1; v--) {
        ans[v] = bag[v].size(); // all children of v are already inside // @answer
        if (v == 1) break;
        set<int> &big = bag[parent[v]], &small = bag[v];
        if (big.size() < small.size()) swap(big, small); // swaps pointers only, O(1) // @swap
        for (int c : small) big.insert(c); // @pour
        small.clear();
    }
    return ans; // @end
}
