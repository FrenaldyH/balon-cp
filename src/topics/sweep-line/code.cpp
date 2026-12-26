#include <bits/stdc++.h>
using namespace std;

using Point = pair<long long, long long>;
struct Segment { Point p, q; int id; }; // p is the left end

long long cross(Point o, Point a, Point b) {
    return (a.first - o.first) * (b.second - o.second) - (a.second - o.second) * (b.first - o.first);
}
bool touch(const Segment &s, const Segment &t) {
    auto side = [](Point a, Point b, Point c) { long long v = cross(a, b, c); return (v > 0) - (v < 0); };
    int a = side(s.p, s.q, t.p), b = side(s.p, s.q, t.q), c = side(t.p, t.q, s.p), d = side(t.p, t.q, s.q);
    if (!a && !b && !c && !d) return max(s.p, t.p) <= min(s.q, t.q);
    return a * b <= 0 && c * d <= 0;
}

// Is s below t at the place where both are active? Only valid while no two active segments touch.
struct Below {
    bool operator()(const Segment &s, const Segment &t) const {
        long long v = s.p.first < t.p.first ? cross(s.p, s.q, t.p) // t starts later: is its start above s?
                    : s.p.first > t.p.first ? -cross(t.p, t.q, s.p)
                    : t.p.second - s.p.second;
        return v != 0 ? v > 0 : s.id < t.id;
    }
};

// Any two segments that share a point, as positions in the list, or {-1, -1}. O(n log n).
pair<int, int> findTouching(vector<Segment> s) {
    vector<array<long long, 3>> events; // x, 0 = start / 1 = end, segment
    for (int i = 0; i < (int)s.size(); i++) {
        if (s[i].p > s[i].q) swap(s[i].p, s[i].q);
        s[i].id = i;
        events.push_back({s[i].p.first, 0, i});
        events.push_back({s[i].q.first, 1, i});
    }
    sort(events.begin(), events.end()); // starts come before ends at the same x // @sort
    set<Segment, Below> active;
    vector<set<Segment, Below>::iterator> where(s.size());
    for (auto [x, end, i] : events) {
        if (!end) {
            auto it = where[i] = active.insert(s[i]).first; // @insert
            if (next(it) != active.end() && touch(s[i], *next(it))) return {i, next(it)->id}; // @above
            if (it != active.begin() && touch(s[i], *prev(it))) return {i, prev(it)->id};
        } else {
            auto up = active.erase(where[i]); // @erase
            if (up != active.end() && up != active.begin() && touch(*up, *prev(up))) return {prev(up)->id, up->id}; // @meet
        }
    }
    return {-1, -1}; // @end
}
