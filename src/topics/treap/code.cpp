#include <bits/stdc++.h>
using namespace std;

// A sequence that can be cut, joined and reversed anywhere. Expected O(log n) per operation.
struct Treap {
    struct Node {
        long long value, sum;
        unsigned pri; // random: a parent always has a larger one than its children
        int size = 1, left = 0, right = 0;
        bool flip = false; // the whole subtree still has to be mirrored
    };
    mt19937 rng{(unsigned)chrono::steady_clock::now().time_since_epoch().count()};
    vector<Node> t; // t[0] means "no node"
    int root = 0;

    Treap(const vector<long long>& a) : t(1, Node{0, 0, 0, 0}) {
        for (long long x : a) {
            t.push_back({x, x, (unsigned)rng()});
            root = merge(root, t.size() - 1);
        }
    }
    void pull(int v) {
        t[v].size = t[t[v].left].size + 1 + t[t[v].right].size;
        t[v].sum = t[t[v].left].sum + t[v].value + t[t[v].right].sum;
    }
    void push(int v) {
        if (!t[v].flip) return;
        swap(t[v].left, t[v].right);
        for (int child : {t[v].left, t[v].right}) t[child].flip ^= child > 0;
        t[v].flip = false;
    }
    // The first k elements, and the rest.
    pair<int, int> split(int v, int k) {
        if (!v) return {0, 0};
        push(v);
        int before = t[t[v].left].size;
        if (before < k) { // v itself belongs to the first part // @toleft
            auto [a, b] = split(t[v].right, k - before - 1);
            t[v].right = a, pull(v);
            return {v, b};
        }
        auto [a, b] = split(t[v].left, k); // @toright
        t[v].left = b, pull(v);
        return {a, v}; // @cut
    }
    // Everything in a comes before everything in b.
    int merge(int a, int b) {
        if (!a || !b) return a | b;
        push(a), push(b);
        if (t[a].pri > t[b].pri) return t[a].right = merge(t[a].right, b), pull(a), a; // @compare
        return t[b].left = merge(a, t[b].left), pull(b), b; // @joined
    }
    // Positions l..r (from 0) as a tree of their own, `work` on it, then put it back.
    template <class F> void onRange(int l, int r, F work) {
        auto [rest, last] = split(root, r + 1);
        auto [first, mid] = split(rest, l);
        work(mid);
        root = merge(merge(first, mid), last);
    }
    void reverse(int l, int r) { onRange(l, r, [&](int v) { t[v].flip ^= true; }); }
    long long sum(int l, int r) {
        long long s = 0;
        onRange(l, r, [&](int v) { s = t[v].sum; });
        return s;
    }
    // Moves positions l..r to the end.
    void toEnd(int l, int r) {
        auto [rest, last] = split(root, r + 1); // @start
        auto [first, mid] = split(rest, l);
        root = merge(merge(first, last), mid); // @end
    }
    vector<long long> values() {
        vector<long long> out;
        function<void(int)> walk = [&](int v) {
            if (!v) return;
            push(v), walk(t[v].left), out.push_back(t[v].value), walk(t[v].right);
        };
        return walk(root), out;
    }
};
