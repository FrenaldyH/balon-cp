#include <bits/stdc++.h>
using namespace std;

// pi[i] = length of the longest proper prefix of s that is also a suffix of s[0..i]. O(|s|).
vector<int> prefixFunction(const string &s) {
    vector<int> pi(s.size());
    for (int i = 1, j = 0; i < (int)s.size(); i++) {
        while (j > 0 && s[i] != s[j]) j = pi[j - 1]; // @pfall
        if (s[i] == s[j]) j++; // @pmatch
        pi[i] = j; // @pset
    }
    return pi;
}

// Every position in t where p starts. p must not be empty. O(|t| + |p|).
vector<int> findAll(const string &t, const string &p) {
    vector<int> pi = prefixFunction(p), found; // @begin
    for (int i = 0, j = 0; i < (int)t.size(); i++) { // j = matched characters of p
        while (j > 0 && (j == (int)p.size() || t[i] != p[j])) j = pi[j - 1]; // @fall
        if (t[i] == p[j]) j++; // @match
        if (j == (int)p.size()) found.push_back(i - j + 1); // @found
    }
    return found; // @end
}
