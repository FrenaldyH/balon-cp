#include <bits/stdc++.h>
using namespace std;

// Longest palindrome around every centre. In "#a#b#" an odd position is a letter and an even one is a gap,
// so odd and even palindromes become one case. len[i] = its length in s. O(|s|).
vector<int> manacher(const string &s) {
    string t = "#";
    for (char ch : s) t += ch, t += '#'; // @build
    int n = t.size();
    vector<int> len(n);
    for (int i = 0, c = 0, r = 0; i < n; i++) { // c = centre of the palindrome that reaches furthest, up to r
        if (i < r) len[i] = min(r - i, len[2 * c - i]); // @mirror
        while (i - len[i] > 0 && i + len[i] + 1 < n && t[i - len[i] - 1] == t[i + len[i] + 1]) len[i]++; // @extend
        if (i + len[i] > r) c = i, r = i + len[i]; // @window
    }
    return len;
}

// The longest palindrome in s, the leftmost one if there are several.
string longestPalindrome(const string &s) {
    vector<int> len = manacher(s);
    int i = max_element(len.begin(), len.end()) - len.begin();
    return s.substr((i - len[i]) / 2, len[i]); // @end
}
