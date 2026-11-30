#include "tree_generators.hpp"
using namespace std; using ii = pair<int,int>; using ll = long long; using vi = vector<int>;

const int SUM_N = 1'000'000;

void shuffle_and_print(int N, int W, vector<ii> &edges) {
    vi order = rnd.perm(N);
    println(N, order[N/2]+1);
    rep(i,1,N) cout << rnd.wnext(2,W) << " \n"[i == N];
    
    shuffle(all(edges));
    for (auto [u,v] : edges) {
        if (rnd.next(2)) swap(u,v);
        println(order[u-1]+1, order[v-1]+1);
    }
}

int main(int argc, char* argv[]) {
    registerGen(argc,argv,1);
    string menu = opt<string>("menu");
    int weight = opt<int>("weight");
    
    cout << "first\n" << 1 << '\n';
    
    vector<ii> edges;
    if (menu == "linear") edges = tree_gen::linear_graph::get(SUM_N);
    if (menu == "binary") edges = tree_gen::binary_tree::get(SUM_N);
    if (menu == "three_legs") edges = tree_gen::three_legs::get(SUM_N);
    if (menu == "semi_linear") edges = tree_gen::semi_linear_graph::get(SUM_N);
    if (menu == "full_degree") edges = tree_gen::full_degree_tree::get(SUM_N);
    if (menu == "random") edges = tree_gen::random_tree::get(SUM_N);
    
    shuffle_and_print(SUM_N, weight, edges);
}
