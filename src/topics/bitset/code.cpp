#include <bits/stdc++.h>
using namespace std;

const int MAX = 100001; // one more than the largest possible total

// All sums that some of the weights can make. O(n * MAX / 64).
vector<int> subsetSums(const vector<int> &w) {
    bitset<MAX> can;
    can[0] = 1; // taking nothing makes 0 // @start
    for (int x : w)
        can |= can << x; // without x, or with x // @shift
    vector<int> sums;
    for (size_t s = can._Find_first(); s < can.size(); s = can._Find_next(s)) sums.push_back(s); // @read
    return sums;
}
