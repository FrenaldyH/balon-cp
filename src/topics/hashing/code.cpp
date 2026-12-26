#include <bits/stdc++.h>
using namespace std;

// Compares any two substrings in O(1), after O(n) preparation. Wrong with a tiny probability.
struct Hash {
    static const long long M = (1LL << 61) - 1; // a large prime
    long long B; // the same random base for all strings that are compared
    vector<long long> h{0}, pw{1}; // h[i] = hash of the first i letters, pw[i] = B^i // @init

    static long long mul(long long a, long long b) { return (__int128)a * b % M; }
    Hash(const string &s, long long base) : B(base) {
        for (unsigned char c : s) {
            h.push_back((mul(h.back(), B) + c) % M); // shift by one letter, add the new one // @add
            pw.push_back(mul(pw.back(), B));
        }
    }
    // Hash of the letters from l on, `len` of them.
    long long get(int l, int len) {
        return (h[l + len] - mul(h[l], pw[len]) + M) % M; // remove everything before l // @cut
    }
    bool same(int i, int j, int len) { return get(i, len) == get(j, len); } // @same
};

// A base nobody can guess in advance.
long long randomBase() {
    static mt19937_64 gen(chrono::steady_clock::now().time_since_epoch().count());
    return uniform_int_distribution<long long>(256, Hash::M - 1)(gen);
}
