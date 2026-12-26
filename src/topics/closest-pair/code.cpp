#include <bits/stdc++.h>
using namespace std;

using Point = pair<long long, long long>;

// Smallest distance between two points, squared so it stays a whole number. Needs 2 points. O(n log n).
long long closestPair(vector<Point> p) {
    sort(p.begin(), p.end()); // @sort
    long long best = LLONG_MAX;
    set<Point> window; // (y, x) of the points that are still close enough in x
    size_t tail = 0;
    for (Point q : p) {
        long long d = ceil(sqrtl(best));
        while (p[tail].first + d <= q.first && p[tail] < q) { // too far to the left // @drop
            window.erase({p[tail].second, p[tail].first});
            tail++;
        }
        for (auto it = window.lower_bound({q.second - d, LLONG_MIN}); it != window.end() && it->first <= q.second + d; ++it) {
            long long dx = q.first - it->second, dy = q.second - it->first;
            best = min(best, dx * dx + dy * dy); // @measure
        }
        window.insert({q.second, q.first}); // @insert
    }
    return best; // @end
}
