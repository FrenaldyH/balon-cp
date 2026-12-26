#include <bits/stdc++.h>
using namespace std;

struct Results {
    unsigned both, any, diff;
};

// The same as a & b, a | b and a ^ b, built one bit at a time to show the rules.
Results combine(unsigned a, unsigned b) {
    Results r{0, 0, 0};
    for (int i = 0; i < 32; i++) {
        bool p = a >> i & 1, q = b >> i & 1; // @read
        if (p && q) r.both |= 1u << i;
        if (p || q) r.any |= 1u << i;
        if (p != q) r.diff |= 1u << i; // @write
    }
    return r; // @end
}

// Small tools worth remembering.
bool has(unsigned x, int i) { return x >> i & 1; }
unsigned lowestBit(unsigned x) { return x & (~x + 1); } // often written x & -x
bool isPowerOfTwo(unsigned x) { return x && !(x & (x - 1)); }
