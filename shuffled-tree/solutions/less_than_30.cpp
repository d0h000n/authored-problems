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
#define pb push_back

const int N = 1e6+3;
int n, x;
vi adj[N];
bool c[N]; // black: 1, white: 0

namespace step1 {
    void solve() {
        cin >> n >> x;
        rep(i,1,n) {
            cin >> c[i];
            adj[i].clear();
        }
        rep(i,2,n) {
            int u, v;
            cin >> u >> v;
            adj[u].pb(v);
            adj[v].pb(u);
        }
        if (n <= 30) {
            vi ans;
            rep(i,1,n) if ((i == x) xor (c[i])) {
                ans.pb(i);
            }
            assert(siz(ans) <= 32);
            cout << siz(ans) << '\n';
            for (auto v : ans) cout << v << ' ';
            cout << '\n';
        }
        else cout << "0\n";
    }
}

namespace step2 {
    void solve() {
        cin >> n;
        rep(i,1,n) {
            cin >> c[i];
            adj[i].clear();
        }
        rep(i,2,n) {
            int u, v;
            cin >> u >> v;
            adj[u].pb(v);
            adj[v].pb(u);
        }
        if (n <= 30) {
            cout << find(c+1,c+n+1,1) - c << '\n';
            return;
        }
        else cout << "1\n";
    }
}

int main() {
    cin.tie(0)->sync_with_stdio(0);
    string CaseName; int TestCase;
    cin >> CaseName >> TestCase;
    
    if (CaseName == "first") {
        while (TestCase--) step1::solve();
    }
    else if (CaseName == "second") {
        while (TestCase--) step2::solve();
    }
    else exit(-1);
}
