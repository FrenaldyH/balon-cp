#include <bits/stdc++.h>
using namespace std;

// Asks the judge whether a[i] < a[j]. endl also flushes, so the judge really sees the question.
bool askJudge(int i, int j) {
    cout << "? " << i << ' ' << j << endl;
    string reply;
    cin >> reply;
    return reply == "YES";
}

// Finds a hidden permutation of 1..n with about n log2 n questions. less(i, j) tells whether a[i] < a[j].
template <class Less>
vector<int> findPermutation(int n, Less less) {
    vector<int> order; // positions, from the smallest hidden number to the largest
    for (int i = 1; i <= n; i++) {
        int lo = 0, hi = order.size(); // the place of i lies between lo and hi // @start
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (less(i, order[mid])) hi = mid; // @ask
            else lo = mid + 1;
        }
        order.insert(order.begin() + lo, i); // @place
    }
    vector<int> a(n);
    for (int k = 0; k < n; k++) a[order[k] - 1] = k + 1; // the k-th smallest position holds k + 1
    return a; // @end
}

// The whole conversation: read n, ask, then report the answer.
void solve() {
    int n;
    cin >> n;
    vector<int> a = findPermutation(n, askJudge);
    cout << "!";
    for (int x : a) cout << ' ' << x;
    cout << endl;
}
