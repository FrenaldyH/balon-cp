#include <bits/stdc++.h>
using namespace std;

// Largest number of guests at one moment. A guest leaving at time t is gone when another arrives at t. O(n log n).
int mostGuests(const vector<pair<int, int>> &guests) {
    vector<pair<int, int>> events; // time, change
    for (auto [from, to] : guests) {
        events.push_back({from, +1}); // @events
        events.push_back({to, -1});
    }
    sort(events.begin(), events.end()); // @sort
    int now = 0, best = 0;
    for (auto [when, change] : events) {
        now += change; // @apply
        best = max(best, now);
    }
    return best; // @end
}
