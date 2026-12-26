#include <bits/stdc++.h>
using namespace std;

// Most movies one person can watch completely. A movie is {start, end}. O(n log n).
int mostMovies(vector<pair<int, int>> movies) {
    sort(movies.begin(), movies.end(), [](const auto &x, const auto &y) {
        return x.second < y.second; // @sort
    });
    int count = 0, freeAt = 0;
    for (auto [start, end] : movies) {
        if (start < freeAt) continue; // @skip
        count++; // @take
        freeAt = end;
    }
    return count; // @end
}
