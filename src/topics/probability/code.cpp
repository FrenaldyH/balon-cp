#include <bits/stdc++.h>
using namespace std;

// dist[j] = probability of exactly j heads, when coin i shows heads with probability p[i]. O(n^2).
vector<double> headCount(const vector<double> &p) {
    vector<double> dist{1}; // no coin yet: surely 0 heads // @init
    for (double q : p) {
        vector<double> next(dist.size() + 1);
        for (int j = 0; j < (int)dist.size(); j++) {
            next[j] += dist[j] * (1 - q); // tails, still j // @tails
            next[j + 1] += dist[j] * q; // heads, one more // @heads
        }
        dist = next;
    }
    return dist; // @end
}

// Average of a distribution: every value times its probability.
double expected(const vector<double> &dist) {
    double e = 0;
    for (int j = 0; j < (int)dist.size(); j++) e += j * dist[j]; // @mean
    return e;
}
