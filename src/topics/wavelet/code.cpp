#include <bits/stdc++.h>
using namespace std;

// Order questions about a range of a fixed array. Values are 0 .. 2^bits - 1.
// Every level sorts the whole row by one bit, so all nodes of the wavelet tree at that depth sit side by side.
struct Wavelet {
    int bits;
    vector<vector<int>> zeros; // zeros[b][i]: how many of the first i values have bit b equal to 0
    Wavelet(vector<int> a, int bits_) : bits(bits_), zeros(bits_, vector<int>(a.size() + 1, 0)) {
        for (int b = bits - 1; b >= 0; b--) {
            for (size_t i = 0; i < a.size(); i++) zeros[b][i + 1] = zeros[b][i] + !(a[i] >> b & 1); // @count
            stable_partition(a.begin(), a.end(), [&](int x) { return !(x >> b & 1); }); // @divide
        }
    }
    // k-th smallest (k from 1) among positions l..r-1. O(bits)
    int kth(int l, int r, int k) const {
        int value = 0;
        for (int b = bits - 1; b >= 0; b--) {
            const vector<int>& z = zeros[b];
            int inside = z[r] - z[l]; // values of the range that go left // @look
            if (k <= inside) l = z[l], r = z[r]; // @left
            else {
                k -= inside; // they are all smaller, so skip them // @right
                l += z.back() - z[l], r += z.back() - z[r]; // ones start after all zeros
                value |= 1 << b;
            }
        }
        return value; // @end
    }
    // How many values at positions l..r-1 are smaller than x. O(bits)
    int below(int l, int r, int x) const {
        if (x >> bits) return r - l;
        int count = 0;
        for (int b = bits - 1; b >= 0; b--) {
            const vector<int>& z = zeros[b];
            if (x >> b & 1) count += z[r] - z[l], l += z.back() - z[l], r += z.back() - z[r];
            else l = z[l], r = z[r];
        }
        return count;
    }
};
