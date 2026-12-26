#include <bits/stdc++.h>
using namespace std;

// Counts the ways to put one queen in every row so that no two attack each other.
struct Queens {
    int n, ways = 0;
    vector<string> g; // '#' marks a forbidden cell
    vector<char> col, down, up; // which columns and diagonals are taken

    explicit Queens(const vector<string> &board)
        : n(board.size()), g(board), col(n), down(2 * n), up(2 * n) {
        place(0);
    }

    void place(int r) {
        if (r == n) { // every row has a queen
            ways++; // @base
            return;
        }
        for (int c = 0; c < n; c++) {
            if (g[r][c] == '#' || col[c] || down[r - c + n] || up[r + c]) continue; // @try
            col[c] = down[r - c + n] = up[r + c] = true; // @choose
            place(r + 1);
            col[c] = down[r - c + n] = up[r + c] = false; // @undo
        }
    } // @back
};
