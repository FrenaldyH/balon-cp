#include <bits/stdc++.h>
using namespace std;

// For each query {l, r}: how many different values are in a[l..r]? O((n + q) log n).
vector<int> distinctInRanges(const vector<int> &a, const vector<pair<int, int>> &q) {
    int n = a.size();
    vector<vector<int>> endsAt(n);
    for (size_t i = 0; i < q.size(); i++) endsAt[q[i].second].push_back(i); // @group

    vector<int> t(n + 1), ans(q.size()); // t: Fenwick tree over the marks
    auto add = [&](int i, int x) { for (i++; i <= n; i += i & -i) t[i] += x; };
    auto before = [&](int i) { int s = 0; for (; i > 0; i -= i & -i) s += t[i]; return s; };

    map<int, int> last; // value -> the place where it is marked
    for (int r = 0; r < n; r++) {
        if (last.count(a[r])) add(last[a[r]], -1); // only the latest copy keeps its mark // @unmark
        last[a[r]] = r;
        add(r, 1); // @mark
        for (int i : endsAt[r]) ans[i] = before(r + 1) - before(q[i].first); // @answer
    }
    return ans; // @end
}
