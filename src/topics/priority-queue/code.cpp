#include <bits/stdc++.h>
using namespace std;

// Binary heap: a tree stored in an array, where every parent >= its children.
struct MaxHeap {
    vector<int> h; // the parent of i is (i - 1) / 2

    void push(int x) { // O(log n)
        h.push_back(x); // @add
        for (int i = (int)h.size() - 1; i > 0 && h[(i - 1) / 2] < h[i]; i = (i - 1) / 2)
            swap(h[i], h[(i - 1) / 2]); // @up
    }

    int pop() { // O(log n)
        int top = h[0];
        h[0] = h.back(); // @pop
        h.pop_back();
        for (int i = 0;;) {
            int big = i;
            for (int c : {2 * i + 1, 2 * i + 2})
                if (c < (int)h.size() && h[c] > h[big]) big = c;
            if (big == i) break;
            swap(h[i], h[big]); // @down
            i = big;
        }
        return top; // @end
    }
};

// In a contest use priority_queue<int> (largest first), or
// priority_queue<int, vector<int>, greater<int>> (smallest first).
