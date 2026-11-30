#include "tree_generators.hpp"
using namespace std; using ii = pair<int,int>; using ll = long long; using vi = vector<int>;

const int SUM_N = 1'000'000;

void shuffle_and_print(int N, int X, vector<ii> &edges) {
    const vector<double> weight = {0, 0.1,-0.1, 0.5,-0.5, 1,-1, 2,-2, 5,-5, 10,-10, 11,-11, 15,-15, 100,-100};
    static int weight_index = -1;
    const double &W = weight[(++weight_index)%=siz(weight)];
    
    vi order = rnd.perm(N);
    
    println(N, X);
    rep(i,1,N) cout << rnd.wnext(0,1,W) << " \n"[i == N];
    shuffle(all(edges));
    for (auto [u,v] : edges) {
        if (rnd.next(2)) swap(u,v);
        println(order[u-1]+1, order[v-1]+1);
    }
}

int main(int argc, char* argv[]) {
    registerGen(argc,argv,1);
    string menu = opt<string>("menu");
    int TC = opt<int>("pieces");
    vi Ns = rnd.partition(TC, SUM_N - 32*TC);
    
    cout << "first\n" << TC << '\n';
    
    if (menu == "omakase") {
        for (int N : Ns) {
            N += 32;
            static int i = -1; vector<ii> edges;
            switch ((++i)%=6) {
                case 0: edges = tree_gen::linear_graph::get(N); break;
                case 1: edges = tree_gen::binary_tree::get(N); break;
                case 2: edges = tree_gen::three_legs::get(N); break;
                case 3: edges = tree_gen::semi_linear_graph::get(N); break;
                case 4: edges = tree_gen::full_degree_tree::get(N); break;
                case 5: edges = tree_gen::random_tree::get(N); break;
            }
            int X = rnd.next(1, N);
            shuffle_and_print(N, X, edges);
        }
    } else {
        for (int N : Ns) {
            N += 32;
            vector<ii> edges;
            if (menu == "linear") edges = tree_gen::linear_graph::get(N);
            if (menu == "binary") edges = tree_gen::binary_tree::get(N);
            if (menu == "three_legs") edges = tree_gen::three_legs::get(N);
            if (menu == "semi_linear") edges = tree_gen::semi_linear_graph::get(N);
            if (menu == "full_degree") edges = tree_gen::full_degree_tree::get(N);
            if (menu == "random") edges = tree_gen::random_tree::get(N);
            
            int X = rnd.next(1, N);
            shuffle_and_print(N, X, edges);
        }
    }
}
