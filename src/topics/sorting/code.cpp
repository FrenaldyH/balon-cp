#include <bits/stdc++.h>
using namespace std;

// Bubble sort. Returns the number of swaps, which is the number of inversions. O(n^2).
long long bubbleSort(vector<int> &a) {
    long long swaps = 0;
    for (int end = (int)a.size() - 1; end > 0; end--) // @pass
        for (int i = 0; i < end; i++)
            if (a[i] > a[i + 1]) { // @compare
                swap(a[i], a[i + 1]); // @swap
                swaps++;
            }
    return swaps; // @end
}

// In a contest, use the library: O(n log n). This one sorts by end, then by start.
void sortByEnd(vector<pair<int, int>> &v) {
    sort(v.begin(), v.end(), [](const auto &x, const auto &y) {
        return x.second != y.second ? x.second < y.second : x.first < y.first;
    });
}
