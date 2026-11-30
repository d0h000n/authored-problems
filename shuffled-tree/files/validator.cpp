#include "testlib.h"
#include <bits/stdc++.h>
using namespace std; using ii = pair<int,int>; using ll = long long; using vi = vector<int>;
#define rep(i,a,b) for (auto i = (a); i <= (b); ++i)
#define per(i,a,b) for (auto i = (b); i >= (a); --i)
#define all(x) begin(x), end(x)
#define siz(x) int((x).size())
#define Mup(x,y) x = max(x,y)
#define mup(x,y) x = min(x,y)
#define fi first
#define se second
#define dbg(...) fprintf(stderr,__VA_ARGS__)

template <const int N>
struct disjoint_set {
    int p[N], s[N];
    void resize(int n) { assert(n < N), iota(p,p+n,0), fill(s,s+n,1); }
    int find(int x) {
        assert(x < N);
        if (x == p[x]) return x;
        return p[x] = find(p[x]);
    }
    void merge(int a, int b) {
        a = find(a), b = find(b);
        assert(a != b);
        if (s[a] > s[b]) swap(a,b);
        s[b] += s[a], p[a] = b;
    }
    int size(int x) {
        return s[find(x)];
    }
    bool same(int a, int b) {
        return find(a) == find(b);
    }
};

const int N = 1e6+3, SUM_N = 1'000'000;
int n, deg[N], sum_n;
disjoint_set<N> ds;

int main(int argc, char** argv){
    registerValidation(argc, argv);
    
    inf.readToken("first","run");
    inf.readEoln();
    
    int TestCase = inf.readInt(1, 100, "TestCase");
    inf.readEoln();
    
    rep(CurrentCase,1,TestCase)
    {
        setTestCase(CurrentCase);
        
        n = inf.readInt(1, 1'000'000, "n"), inf.readSpace();
        inf.readInt(1, n, "~x~"), inf.readEoln();
        sum_n += n;
        ensuref(sum_n <= SUM_N, "sum of n must be less than 1'000'000");
        
        ds.resize(n+1);
        fill(deg, deg+n+1, 0);
        
        inf.readInts(n, 0,1, "colors");
        inf.readEoln();
        
        rep(i,2,n) {
            int u, v;
            u = inf.readInt(1, n, "u"), inf.readSpace();
            v = inf.readInt(1, n, "v"), inf.readEoln();
            
            ensuref(u != v, "no loops");
            ensuref(!ds.same(u,v), "no cycles");
            
            ds.merge(u,v);
            
            ensuref(++deg[u] <= 3, "There are no nodes with a degree greater than 3");
            ensuref(++deg[v] <= 3, "There are no nodes with a degree greater than 3");
            
        }
        ensuref(ds.size(1) == n, "tree must be connected");
    }
    
    inf.readEof();
}
