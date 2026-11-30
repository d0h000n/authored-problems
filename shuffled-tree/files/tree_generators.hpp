#include "testlib.h"
#include <bits/stdc++.h>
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

// 1-index
namespace tree_gen {
using namespace std; using ii = pair<int,int>; using ll = long long; using vi = vector<int>;
    
    vector<ii> res;
    
    namespace linear_graph {
        vector<ii> get(int n) {
            assert(n > 32), res.clear();
            rep(i,1,n-1) res.pb({i,i+1});
            return res;
        }
    }

    namespace binary_tree { // 완전 이진 트리로 했음
        vector<ii> get(int n) {
            assert(n > 32), res.clear();
            rep(i,2,n) res.pb({i,i/2});
            return res;
        }
    }

    namespace three_legs {
        vector<ii> get(int n) {
            assert(n > 32), res.clear();
            rep(i,2,n) res.pb({max(1,i-3),i});
            return res;
        }
    }

    namespace semi_linear_graph {
        vector<ii> get(int n) {
            assert(n > 32), res.clear();
            rep(i,2,n) {
                if (i%2) res.pb({i-2,i});
                else res.pb({i-1,i});
            }
            return res;
        }
    }

    namespace full_degree_tree {
        vector<ii> get(int n) {
            assert(n > 32), res.clear();
            
            res.pb({1,2}), res.pb({1,3}), res.pb({1,4});
            queue<int> q({2,3,4});
            
            int i = 4;
            while (true) {
                int s = q.front(); q.pop();
                
                if (++i <= n) {
                    res.pb({s,i});
                    q.push(i);
                } else break;
                
                if (++i <= n) {
                    res.pb({s,i});
                    q.push(i);
                } else break;
            }
            return res;
        }
    }

    namespace random_tree {
        vector<ii> get(int n) {
            assert(n > 32), res.clear();
            vi deg(n+1);
            set<int> S{1};
            rep(i,2,n) {
                assert(not empty(S));
                auto it = S.lower_bound(rnd.next(1,i-1));
                if (it == end(S)) it = begin(S);
                res.pb({ i, *it });
                if (++deg[*it] == 3) S.erase(it);
                ++deg[i];
                S.insert(i);
            }
            return res;
        }
    }
}