// Compares src/topics/priority-queue/code.cpp with brute force on small random inputs.
#include "../../src/topics/priority-queue/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)
vector<int> numbers(int n, int lo, int hi) { vector<int> a(n); for (int &x : a) x = rnd(lo, hi); return a; }

int main() {
    for (int it = 0; it < 2000; it++) {
        MaxHeap mine;
        priority_queue<int> want;
        for (int k = rnd(1, 80); k > 0; k--) {
            if (want.empty() || rnd(0, 2)) {
                int x = rnd(-20, 20);
                mine.push(x), want.push(x);
            } else {
                CHECK(mine.pop() == want.top());
                want.pop();
            }
            CHECK(mine.h.size() == want.size());
        }
        for (; !want.empty(); want.pop()) CHECK(mine.pop() == want.top());
    }
    puts("2000 random sequences against std::priority_queue");
}
