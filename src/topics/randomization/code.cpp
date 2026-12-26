#include <bits/stdc++.h>
using namespace std;

// Seeded by the clock, so nobody can prepare an input against it.
mt19937_64 rng(chrono::steady_clock::now().time_since_epoch().count());
long long randomIn(long long lo, long long hi) { return uniform_int_distribution<long long>(lo, hi)(rng); }

// Finds the value that fills more than half of a range. O(tries * log n) per question
struct Majority {
    vector<int> a;
    unordered_map<int, vector<int>> places; // sorted positions of each value
    Majority(const vector<int>& a_) : a(a_) {
        for (size_t i = 0; i < a.size(); i++) places[a[i]].push_back(i); // @start
    }
    int count(int x, int l, int r) const {
        const vector<int>& p = places.at(x);
        return upper_bound(p.begin(), p.end(), r) - lower_bound(p.begin(), p.end(), l);
    }
    // Position of such a value in l..r, or -1. If one exists, it is missed with a chance below 2^-tries.
    int find(int l, int r, int tries = 40) const {
        while (tries--) {
            int i = randomIn(l, r); // @pick
            if (2 * count(a[i], l, r) > r - l + 1) return i; // checked, so never wrong // @check
        }
        return -1; // @none
    }
};

// Compares two ranges as bags of values: same values, same number of times. O(1) per question
struct BagHash {
    vector<unsigned long long> sum;
    BagHash(const vector<int>& a) : sum(a.size() + 1) {
        unordered_map<int, unsigned long long> code; // every value gets its own random number
        for (size_t i = 0; i < a.size(); i++) {
            if (!code.count(a[i])) code[a[i]] = rng();
            sum[i + 1] = sum[i] + code[a[i]];
        }
    }
    unsigned long long of(int l, int r) const { return sum[r + 1] - sum[l]; } // equal bags always agree
};
