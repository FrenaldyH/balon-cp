#include <bits/stdc++.h>
using namespace std;

// Counts pairs i < j with x[i] < x[j] and y[i] < y[j]. O(n log^2 n).
struct Cdq {
    vector<array<int, 2>> p; // (x, y), y between 1 and size
    vector<int> bit; // Fenwick tree over y
    void add(int y, int by) {
        for (; y < (int)bit.size(); y += y & -y) bit[y] += by;
    }
    int below(int y) const { // how many are inside with a smaller value than y
        int s = 0;
        for (y--; y > 0; y -= y & -y) s += bit[y];
        return s;
    }
    long long solve(int l, int r) { // [l, r), sorted by x when it returns
        if (r - l < 2) return 0;
        int mid = (l + r) / 2;
        long long pairs = solve(l, mid) + solve(mid, r); // both people from the same half // @halves
        int i = l;
        for (int j = mid; j < r; j++) { // one from each half: the left one always came earlier
            while (i < mid && p[i][0] < p[j][0]) add(p[i++][1], 1); // @insert
            pairs += below(p[j][1]); // @count
        }
        while (i > l) add(p[--i][1], -1); // @clear
        inplace_merge(p.begin() + l, p.begin() + mid, p.begin() + r); // @merge
        return pairs;
    }
    long long run(const vector<array<int, 2>> &points) {
        p = points;
        vector<int> ys;
        for (auto [x, y] : p) ys.push_back(y);
        sort(ys.begin(), ys.end());
        for (auto &[x, y] : p) y = lower_bound(ys.begin(), ys.end(), y) - ys.begin() + 1;
        bit.assign(p.size() + 1, 0);
        return solve(0, p.size()); // @end
    }
};
