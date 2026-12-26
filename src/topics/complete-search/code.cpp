#include <bits/stdc++.h>
using namespace std;

// Largest squared distance between two points: look at every pair once. O(n^2).
long long farthest(const vector<pair<int, int>> &p) {
    long long best = 0; // @start
    for (size_t i = 0; i < p.size(); i++)
        for (size_t j = i + 1; j < p.size(); j++) {
            long long dx = p[i].first - p[j].first;
            long long dy = p[i].second - p[j].second;
            best = max(best, dx * dx + dy * dy); // @pair
        }
    return best; // @end
}
