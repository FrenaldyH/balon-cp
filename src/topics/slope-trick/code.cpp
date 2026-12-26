#include <bits/stdc++.h>
using namespace std;

// Fewest steps of +1 or -1 that make a non-decreasing, and one array that reaches it. O(n log n)
pair<long long, vector<long long>> makeSorted(const vector<long long>& a) {
    priority_queue<long long> bends; // left of each bend the curve is one step steeper
    vector<long long> b;
    long long cost = 0; // lowest value of the curve
    for (long long x : a) {
        bends.push(x), bends.push(x); // add |x - y|, whose slope changes by 2 at x // @add
        cost += bends.top() - x; // @cost
        bends.pop(); // cut the rising part: a later value may always be higher // @cut
        b.push_back(bends.top()); // cheapest last value so far
    }
    for (int i = (int)b.size() - 2; i >= 0; i--) b[i] = min(b[i], b[i + 1]); // @back
    return {cost, b};
}
