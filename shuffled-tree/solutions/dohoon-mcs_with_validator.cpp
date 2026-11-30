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

void fucking_validator(int n, const vi adj[]) {
    vi p(n+1), s(n+1,1);
    iota(all(p),0);
    function<int(int)> _find = [&](int x) {
        assert(x <= n);
        if (x == p[x]) return x;
        return p[x] = _find(p[x]);
    };
    auto _merge = [&](int a, int b) {
        a = _find(a), b = _find(b);
        assert(a != b);
        if (s[a] > s[b]) swap(a,b);
        s[b] += s[a], p[a] = b;
    };
    auto _size = [&](int x) { return s[_find(x)]; };
    auto _same = [&](int a, int b) { return _find(a) == _find(b); };
    
    int edge_count = 0;
    rep(i,1,n) {
        assert(siz(adj[i]) <= 3);
        edge_count += siz(adj[i]);
        for (int j : adj[i]) if (i < j) {
            assert(not _same(i,j));
            _merge(i,j);
        }
    }
    assert(_size(1) == n);
    assert(edge_count == 2*(n-1));
}

const int N = 1e6+3;
int n, x;
vi adj[N];
bool c[N]; // black: 1, white: 0
int distFromX[N], distFromR[N];

void init_distance(int s, int dist[]) {
    dist[s] = 0;
    function<void(int,int)> dfs = [&](int s, int e) {
        for (auto u : adj[s]) if (u != e) {
            dist[u] = dist[s]+1, dfs(u,s);
        }
    };
    dfs(s,-1);
}

// 사용한 centroid는 꼭 색칠해주기
// 한 번 돌고 나면 erased를 전부 false로 세팅해주기 (clear())
namespace centroid {
    int sub[N];
    bool erased[N];
    void clear(int n) {
        fill(erased,erased+n,false);
    }
    void set_subtree_size(int s, int e = -1) {
        sub[s] = 1;
        for (auto u : adj[s]) if (u != e and not erased[u]) {
            set_subtree_size(u,s), sub[s] += sub[u];
        }
    }
    int find_centroid(int s) {
        set_subtree_size(s);
        int S = sub[s];
        function<int(int,int)> dfs = [&](int s, int e) {
            for (auto u : adj[s]) if (u != e and not erased[u]) {
                if (sub[u] > S/2) return dfs(u,s);
            }
            return s;
        };
        return dfs(s,-1);
    }
    ii find_pair_of_centroid(int s) {
        int a = find_centroid(s), b = -1, S = sub[s];
        if (S%2) return {a,b};
        
        for (auto u : adj[a]) if (not erased[u]) {
            set_subtree_size(u);
            bool flag = true;
            for (auto v : adj[u]) if (not erased[v]) {
                if (sub[v] > S/2) flag = false;
            }
            if (flag) b = u;
        }
        return {a,b};
    }
}

int closer_centroid(int s, int dist[]) {
    auto [a,b] = centroid::find_pair_of_centroid(s);
    if (b == -1 or dist[a] < dist[b]) return a;
    return b;
}

namespace step1 {
    vi blacks, whites, dummy1, dummy2;
    
    void newjeans_hanni(int s) { // s is centroid
        blacks.pb(s), centroid::erased[s] = true;
        
        int object = -1;
        {
            int d = 1e9;
            for (auto u : adj[s]) if (not centroid::erased[u]) {
                if (d > distFromX[u]) {
                    object = u;
                    d = distFromX[u];
                }
            }
            assert(object != -1 or distFromX[s] == 0);
            if (distFromX[s] == 0) object = -1;
        }
        
        for (auto u : adj[s]) if (not centroid::erased[u]) {
            if (u == object) {
                if (distFromX[s] > 0)
                    newjeans_hanni(closer_centroid(u, distFromR));
            } else {
                whites.pb(closer_centroid(u, distFromR));
            }
        }
    }
    
    void color(int root) {
        vi need_xor, no_need_xor;
        sort(all(blacks)), sort(all(whites));
        {
            // black & white valid test
            for (auto b : blacks) assert(!binary_search(all(whites),b));
            rep(i,0,siz(blacks)-2) assert(blacks[i] != blacks[i+1]);
            rep(i,0,siz(whites)-2) assert(whites[i] != whites[i+1]);
            assert(siz(blacks) <= 20);
            assert(siz(whites)+siz(dummy1) <= 39);
            assert(siz(dummy1) <= 1);
            if (siz(dummy1) == 1) whites.pb(dummy1.front()), sort(all(whites)), whites.erase(unique(all(whites)),end(whites));
        }
        
        rep(i,1,n) {
            if (binary_search(all(blacks),i) and !c[i]) {
                need_xor.pb(i);
            }
            else if (binary_search(all(whites),i) and c[i]) {
                need_xor.pb(i);
            }
            else if (binary_search(all(blacks),i) or binary_search(all(whites),i)) {
                no_need_xor.pb(i);
            }
        }
        {
            // need_xor & no_need_xor valid test
            assert(siz(need_xor) + siz(no_need_xor) <= 59);
        }
        
        if (siz(no_need_xor) < siz(need_xor)) {
            swap(no_need_xor, need_xor);
        }
        
        vi ans;
        bool every_xor = 0;
        rep(i,1,n) {
            if (binary_search(all(need_xor),i)) {
                c[i] ^= 1;
                ans.pb(i);
            }
            every_xor ^= c[i];
        }
        
        if (every_xor != c[root]) {
            bool flag = false;
            rep(i,1,n) {
                if (!binary_search(all(blacks),i) and !binary_search(all(whites),i)) {
                    c[i] ^= 1;
                    ans.pb(i);
                    flag = true;
                    break;
                }
            }
            assert(flag);
        }
        
        cout << siz(ans) << '\n';
        for (auto v : ans) cout << v << ' ';
        cout << '\n';
    }
    
    void solve() {
        cin >> n >> x;
        rep(i,1,n) cin >> c[i], adj[i].clear();
        rep(i,2,n) {
            int u, v; cin >> u >> v;
            adj[u].pb(v), adj[v].pb(u);
        }
        fucking_validator(n, adj);
        if (n <= 30) {
            vi ans;
            rep(i,1,n) if ((i == x) xor (c[i])) {
                ans.pb(i);
            }
            assert(siz(ans) <= 30);
            cout << siz(ans) << '\n';
            for (auto v : ans) cout << v << ' ';
            cout << '\n';
            return;
        }
        
        init_distance(x, distFromX);
        centroid::clear(n+1);
        blacks.clear(), whites.clear(), dummy1.clear(), dummy2.clear();
        
        auto [a,b] = centroid::find_pair_of_centroid(1);
        int root;
        if (b == -1) root = a;
        else if (distFromX[a] < distFromX[b]) root = a, dummy1.pb(b);
        else root = b, dummy1.pb(a);
        
        init_distance(root, distFromR);
        newjeans_hanni(root);
        
        color(root);
    }
}

namespace step2 {
    bool every_xor;
    int guess_object(int s) {
        centroid::erased[s] = true;
        for (auto u : adj[s]) if (not centroid::erased[u]) {
            int x = closer_centroid(u, distFromR);
            if (c[x] == every_xor) {
                return guess_object(x);
            }
        }
        return s;
    }
    void solve() {
        cin >> n;
        rep(i,1,n) cin >> c[i], adj[i].clear();
        rep(i,2,n) {
            int u, v; cin >> u >> v;
            adj[u].pb(v), adj[v].pb(u);
        }
        fucking_validator(n, adj);
        if (n <= 30) {
            cout << find(c+1,c+n+1,1) - c << '\n';
            return;
        }
        
        every_xor = 0;
        rep(i,1,n) every_xor ^= c[i];
        
        centroid::clear(n+1);
        
        auto [a,b] = centroid::find_pair_of_centroid(1);
        int root;
        if (b == -1) root = a;
        else if (every_xor == c[a]) root = a, assert(c[a] != c[b]);
        else root = b, assert(c[a] != c[b]);
        
        init_distance(root, distFromR);
        cout << guess_object(root) << '\n';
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
