#include <bits/stdc++.h>
using namespace std;

// One longest common subsequence of s and t. O(|s| |t|).
string lcs(const string &s, const string &t) {
    int n = s.size(), m = t.size();
    vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0)); // dp[i][j] = answer for the first i and j letters // @init
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++)
            if (s[i - 1] == t[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1; // @match
            else dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]); // @skip
    string common;
    for (int i = n, j = m; i > 0 && j > 0;) // walk back to find the letters
        if (s[i - 1] == t[j - 1]) common += s[i - 1], i--, j--; // @take
        else if (dp[i - 1][j] >= dp[i][j - 1]) i--; // @back
        else j--;
    reverse(common.begin(), common.end());
    return common; // @end
}
