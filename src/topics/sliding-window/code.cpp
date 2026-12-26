#include <bits/stdc++.h>
using namespace std;

// Largest value in every window of length k. O(n).
vector<int> windowMax(const vector<int> &a, int k) {
    vector<int> best;
    deque<int> dq; // indices, their values decrease from front to back // @init
    for (int i = 0; i < (int)a.size(); i++) {
        if (!dq.empty() && dq.front() <= i - k) dq.pop_front(); // left the window // @expire
        while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back(); // a[i] stays longer and is not smaller // @pop
        dq.push_back(i); // @push
        if (i >= k - 1) best.push_back(a[dq.front()]); // @best
    }
    return best; // @end
}
