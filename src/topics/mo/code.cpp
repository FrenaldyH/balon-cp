#include <bits/stdc++.h>
using namespace std;

// For each query {l, r}: how many different values are in a[l..r]?
// O((n + q) * sqrt(n)). Values index an array, so compress them first when they are large.
vector<int> distinctInRanges(const vector<int> &a, const vector<pair<int, int>> &q) {
    int b = ceil(sqrt(a.size()));
    vector<int> order(q.size()), cnt(*max_element(a.begin(), a.end()) + 1), ans(q.size());
    iota(order.begin(), order.end(), 0);
    sort(order.begin(), order.end(), [&](int x, int y) { // by block of l, then by r // @sort
        return pair{q[x].first / b, q[x].second} < pair{q[y].first / b, q[y].second};
    });

    int l = 0, r = -1, kinds = 0; // the window a[l..r] starts empty
    auto add = [&](int i) { kinds += cnt[a[i]]++ == 0; };
    auto drop = [&](int i) { kinds -= --cnt[a[i]] == 0; };
    for (int i : order) { // @query
        while (l > q[i].first) add(--l); // grow before shrinking // @growleft
        while (r < q[i].second) add(++r); // @growright
        while (l < q[i].first) drop(l++); // @dropleft
        while (r > q[i].second) drop(r--); // @dropright
        ans[i] = kinds; // @answer
    }
    return ans; // @end
}
