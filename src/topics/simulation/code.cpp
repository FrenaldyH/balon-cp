#include <bits/stdc++.h>
using namespace std;

struct Robot {
    int r, c, dir; // dir: 0 up, 1 right, 2 down, 3 left
};

// Runs the commands one by one, exactly as the statement says. O(commands).
Robot walk(const vector<string> &g, Robot p, const string &commands) {
    const int dr[] = {-1, 0, 1, 0}, dc[] = {0, 1, 0, -1};
    const int rows = g.size(), cols = g[0].size();
    for (char ch : commands) { // @loop
        if (ch == 'R') p.dir = (p.dir + 1) % 4; // @right
        if (ch == 'L') p.dir = (p.dir + 3) % 4; // @left
        if (ch != 'F') continue;
        int r = p.r + dr[p.dir], c = p.c + dc[p.dir]; // @look
        if (r < 0 || c < 0 || r >= rows || c >= cols || g[r][c] == '#') continue; // @blocked
        p.r = r, p.c = c; // @move
    }
    return p; // @end
}
