#include <bits/stdc++.h>
using namespace std;

// For each i: index of the nearest smaller element on the left, or -1. O(n).
vector<int> previousSmaller(const vector<int> &a) {
    vector<int> ans(a.size(), -1), st; // st holds indices, values strictly increasing
    for (int i = 0; i < (int)a.size(); i++) { // @loop
        while (!st.empty() && a[st.back()] >= a[i]) st.pop_back(); // @pop
        if (!st.empty()) ans[i] = st.back(); // @answer
        st.push_back(i); // @push
    }
    return ans; // @end
}
