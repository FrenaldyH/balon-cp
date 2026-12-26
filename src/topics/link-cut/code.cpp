#include <bits/stdc++.h>
using namespace std;

// Forest whose edges come and go, with sums over paths. Nodes are 1..n. O(log n) amortised per operation.
// Every chain of the forest is one splay tree, ordered by depth. The top of a splay remembers
// the node above its chain in `parent`, but that node does not list it as a child.
struct LinkCut {
    struct Node {
        int child[2] = {0, 0}, parent = 0;
        bool flip = false;
        long long value = 0, sum = 0;
    };
    vector<Node> t;
    LinkCut(const vector<long long>& value) : t(value.size() + 1) {
        for (size_t i = 0; i < value.size(); i++) t[i + 1].value = t[i + 1].sum = value[i]; // @start
    }

    // Makes the path from the root to v one chain, with v at its lower end and on top of its splay.
    void access(int v) {
        for (int below = 0, u = v; u; below = u, u = t[u].parent) {
            splay(u);
            t[u].child[1] = below; // u drops its old lower part and takes the chain we came from // @jump
            pull(u);
        }
        splay(v); // @whole
    }
    void makeRoot(int v) { access(v), t[v].flip ^= true; } // the path is now read in reverse
    int findRoot(int v) {
        access(v);
        for (push(v); t[v].child[0]; push(v)) v = t[v].child[0];
        return splay(v), v;
    }
    bool link(int u, int v) {
        makeRoot(u);
        if (findRoot(v) == u) return false; // already connected
        t[u].parent = v; // @link
        return true;
    }
    bool cut(int u, int v) {
        makeRoot(u), access(v);
        push(v);
        if (t[v].child[0] != u) return false;
        push(u);
        if (t[u].child[1]) return false; // other nodes lie between them
        t[v].child[0] = t[u].parent = 0; // @cut
        pull(v);
        return true;
    }
    // Both ends included. u and v must be connected.
    long long pathSum(int u, int v) { return makeRoot(u), access(v), t[v].sum; } // @sum
    void setValue(int v, long long x) { access(v), t[v].value = x, pull(v); }

private:
    bool isTop(int v) const {
        int p = t[v].parent;
        return !p || (t[p].child[0] != v && t[p].child[1] != v);
    }
    void pull(int v) { t[v].sum = t[t[v].child[0]].sum + t[v].value + t[t[v].child[1]].sum; }
    void push(int v) {
        if (!t[v].flip) return;
        swap(t[v].child[0], t[v].child[1]);
        for (int c : t[v].child) t[c].flip ^= c > 0;
        t[v].flip = false;
    }
    void rotate(int v) {
        int p = t[v].parent, g = t[p].parent;
        bool side = t[p].child[1] == v;
        if (!isTop(p)) t[g].child[t[g].child[1] == p] = v;
        int inner = t[v].child[!side];
        t[p].child[side] = inner;
        if (inner) t[inner].parent = p;
        t[v].child[!side] = p, t[p].parent = v, t[v].parent = g;
        pull(p), pull(v);
    }
    void splay(int v) {
        vector<int> up{v}; // flips have to go down before anything rotates
        while (!isTop(up.back())) up.push_back(t[up.back()].parent);
        for (; !up.empty(); up.pop_back()) push(up.back());
        while (!isTop(v)) {
            int p = t[v].parent, g = t[p].parent;
            if (!isTop(p)) rotate((t[p].child[1] == v) == (t[g].child[1] == p) ? p : v);
            rotate(v);
        }
    }
};
