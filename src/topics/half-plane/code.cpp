#include <bits/stdc++.h>
using namespace std;

using Real = long double;
const Real EPS = 1e-9;
struct Vec { Real x, y; };
Vec operator-(Vec a, Vec b) { return {a.x - b.x, a.y - b.y}; }
Real cross(Vec a, Vec b) { return a.x * b.y - a.y * b.x; }

struct HalfPlane { // everything to the left of the line through p with direction d
    Vec p, d;
    Real angle;
    HalfPlane(Vec a = {0, 0}, Vec b = {1, 0}) : p(a), d(b - a), angle(atan2l(d.y, d.x)) {}
    bool out(Vec q) const { return cross(d, q - p) <= EPS; } // touching the line counts as out
};
Vec meet(const HalfPlane &a, const HalfPlane &b) {
    Real t = cross(b.p - a.p, b.d) / cross(a.d, b.d);
    return {a.p.x + a.d.x * t, a.p.y + a.d.y * t};
}

// Corners of the common area, counter-clockwise. Empty if there is no area. O(n log n).
vector<Vec> commonArea(vector<HalfPlane> h, Real lo, Real hi) { // only looks inside the box lo..hi
    vector<Vec> box = {{lo, lo}, {hi, lo}, {hi, hi}, {lo, hi}};
    for (int i = 0; i < 4; i++) h.push_back({box[i], box[(i + 1) % 4]});
    sort(h.begin(), h.end(), [](const HalfPlane &a, const HalfPlane &b) { return a.angle < b.angle; }); // @sort
    deque<HalfPlane> q;
    for (const HalfPlane &l : h) {
        while (q.size() > 1 && l.out(meet(q.end()[-2], q.back()))) q.pop_back(); // @back
        while (q.size() > 1 && l.out(meet(q[0], q[1]))) q.pop_front(); // @front
        if (!q.empty() && fabsl(cross(q.back().d, l.d)) < EPS) { // parallel lines have no meeting point
            bool same = q.back().d.x * l.d.x + q.back().d.y * l.d.y > 0;
            if (!same) return {}; // they face away from each other // @opposite
            if (!l.out(q.back().p)) continue; // the old one is stricter // @parallel
            q.pop_back();
        }
        q.push_back(l); // @push
    }
    while (q.size() > 2 && q[0].out(meet(q.end()[-2], q.back()))) q.pop_back(); // the ring closes // @close
    while (q.size() > 2 && q.back().out(meet(q[0], q[1]))) q.pop_front();
    if (q.size() < 3) return {}; // @empty
    vector<Vec> corners;
    for (size_t i = 0; i < q.size(); i++) corners.push_back(meet(q[i], q[(i + 1) % q.size()]));
    return corners; // @end
}
