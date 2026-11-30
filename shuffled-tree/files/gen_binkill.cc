#include "testlib.h"
#include <bits/stdc++.h>
using namespace std;

int main(int argc, char **argv)
{
    registerGen(argc, argv, 1);
    int n = opt<int>("n");
    int bm = opt<int>("bm");

    vector<int> perm = rnd.perm(n);
    vector<int> C(n);
    for (int i = 0; i < n; i++)
        C[perm[i]] = (i % 2) ^ ((bm >> 3) & 1);

    for (int j = 0; j < 3; j++)
        C[perm[j]] = (bm >> j) & 1;

    vector<pair<int, int>> edg;
    for (int i = 2; i <= n; i++)
    {
        int u = perm[i / 2 - 1] + 1;
        int v = perm[i - 1] + 1;
        if (rnd.next(2))
            swap(u, v);
        edg.emplace_back(u, v);
    }
    shuffle(edg.begin(), edg.end());

    println("first");
    println(1);
    println(n, perm[n / 2] + 1);
    println(C);
    for (auto [u, v] : edg)
        println(u, v);
}
