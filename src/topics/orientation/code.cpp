#include <bits/stdc++.h>
using namespace std;

using Point = pair<long long, long long>;

// > 0 if p is on the left when walking from a to b, < 0 on the right, 0 on the line.
long long cross(Point a, Point b, Point p) {
    long long right = (b.first - a.first) * (p.second - a.second); // @first
    long long left = (b.second - a.second) * (p.first - a.first); // @second
    return right - left; // @sign
}

// Sorts directions seen from (0, 0) counter-clockwise, from just above -180 degrees up to 180. No atan2.
void sortByAngle(vector<Point> &p) {
    auto upper = [](Point q) { return q.second > 0 || (q.second == 0 && q.first < 0); };
    sort(p.begin(), p.end(), [&](Point a, Point b) {
        if (upper(a) != upper(b)) return upper(b);
        return cross({0, 0}, a, b) > 0; // within one half, "b is left of a" means b comes later
    });
}
