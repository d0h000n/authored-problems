#include "testlib.h"
#include <bits/stdc++.h>
using namespace std;

int main(int argc, char **argv)
{
    registerGen(argc, argv, 1);
    int t = opt<int>("t");
    int n = opt<int>("n");
    int bm = opt<int>("bm");
    bool c = opt<bool>("c");

    println("first");
    println(t);
    while (t--)
    {
        vector<int> perm = rnd.perm(n);
        vector<int> C(n);
        for (int i = 0; i < n; i++)
            C[perm[i]] = (i % 2) ^ ((bm >> 2) & 1);

        for (int j = 0; j < 2; j++)
            C[perm[j]] = (bm >> j) & 1;

        vector<pair<int, int>> edg;
        edg.emplace_back(perm[0] + 1, perm[1] + 1);
        for (int i = 4; i <= n + 1; i++)
        {
            int u = perm[i / 2 - 2] + 1;
            int v = perm[i - 2] + 1;
            if (rnd.next(2))
                swap(u, v);
            edg.emplace_back(u, v);
        }
        shuffle(edg.begin(), edg.end());

        println(n, perm[c ? 0 : (n / 2)] + 1);
        println(C);
        for (auto [u, v] : edg)
            println(u, v);
    }
}
