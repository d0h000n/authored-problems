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

// 주의: println 사용하지 말기 (내부적으로 endl을 사용하고 있음)

struct TC {
    int n, x;
    vi clrs;
    vector<ii> edges;
};

int TestCase;

namespace step1 {
    vector<TC> tcs;
    int maxk;
    
    void generate_tcs() {
        // generator가 생성한 input을 first에 출력해줌
        for (auto &[n, x, colors, edges] : tcs) {
            
            n = inf.readInt(), x = inf.readInt();
            cout << n << ' ' << x << '\n';
            
            colors = inf.readInts(n);
            rep(i,0,n-1) cout << colors[i] << " \n"[i==n-1];
            
            edges.resize(n-1);
            for (auto &[u,v] : edges) {
                u = inf.readInt(), v = inf.readInt();
                cout << u << ' ' << v << '\n';
            }
        }
        cout.flush();
    }
    
    void update_trees() {
        maxk=0;
        for (auto &[n, x, colors, edges] : tcs) {
            // user output을 받아서 k개의 정점에 색깔 flip을 해줌
            // 색깔을 flip할 정점들의 개수
            int k = ouf.readInt(0,30,"k");
            Mup(maxk,k);
            // 받아서 flip함
            rep(i,1,k) {
                int u = ouf.readInt(1,n,"ui");
                colors[u-1] ^= 1;
            }
            
            // ord는 섞은 순서를 나타내는 순열. 당연히 섞음
            // edges도 섞음
            vi ord = rnd.perm(n);
            shuffle(all(edges));
            
            // 순열대로 색깔의 순서를 바꾸기 위해 임시 배열 c에 복사 후 변경
            auto c = colors;
            rep(i,0,n-1) c[ord[i]] = colors[i];
            colors = c;
            
            // x 및 간선 리스트의 모든 정점들을 순열 ord에 맞게 바꿔줌
            // (u,v)도 (v,u)로 뒤집을지 말지 정해줌
            x = ord[x-1]+1;
            for (auto &[u,v] : edges) {
                u = ord[u-1]+1, v = ord[v-1]+1;
                if (rnd.next(2)) swap(u,v);
            }
        }
        // test case들도 마지막으로 섞어줌
        shuffle(all(tcs));
    }
    
    void send_to_second_step() {
        // tout으로 inf에 second 입력을 되돌려줌
        tout << "second\n" << TestCase << "\n";
        tout << maxk << '\n';
        for (const auto &[n, x, colors, edges] : tcs) {
            tout << n << " " << x << "\n";
            rep(i,0,n-1) tout << colors[i] << " \n"[i==n-1];
            for (const auto &[u,v] : edges) {
                tout << u << " " << v << "\n";
            }
        }
        tout.flush();
    }
    
    void judge() {
        tcs.resize(TestCase);
        generate_tcs();
        update_trees();
        send_to_second_step();
        if (!ouf.seekEof()) quitf(_wa,"dirt detected");
        quitf(_ok,"valid move on first run");
    }
}

namespace step2 {
    vector<ii> tcs;
    int maxk;
    void generate_user_input() {
        // step1에서 tout을 통해 inf에 넣은 second의 입력을 여기서 출력함
        maxk = inf.readInt(0,30,"max k");
        for (auto &[n, x] : tcs) {
            
            n = inf.readInt(1,1'000'000,"n"), x = inf.readInt(1,n,"x");
            cout << n << "\n";
            
            auto colors = inf.readInts(n,0,1,"colors");
            rep(i,0,n-1) {
                cout << colors[i] << " \n"[i+1==n];
            }
            
            rep(i,2,n) {
                int u = inf.readInt(1,n,"u"), v = inf.readInt(1,n,"v");
                cout << u << ' ' << v << '\n';
            }
        }
        cout.flush();
    }
    void verdict() {
        // user output이 실제 목표 정점과 일치하지 않는다면 오답임
        for (const auto &[n, x] : tcs) {
            if (x != ouf.readInt(1,n,"user answer")) {
                quitf(_wa,"x is incorrect");
            }
        }
    }
    void judge() {
        tcs.resize(TestCase);
        generate_user_input();
        verdict();
        if (!inf.seekEof()) quitf(_fail,"inf에 뭔가가 남았다");
        if (!ouf.seekEof()) quitf(_wa,"dirt detected");
        tout << maxk;
        quitf(_ok, "오케오케");
        // quitf 내부 구현이 다음과 같기 때문에, ouf에 maxk의 dirt가 남았지만 interactor라서 예외적으로 checker에 넘겨줍니다
        // if (__testlib_shouldCheckDirt(result)) {
        //     if (testlibMode != _interactor && !ouf.seekEof())
        //         quit(_dirt, "Extra information in the output file");
        // }
    }
}

int main(int argc, char* argv[]) {
    registerInteraction(argc,argv);
    cin.tie(0)->sync_with_stdio(0);
    
    string turn = inf.readToken("first|second");
    TestCase = inf.readInt(1,1'000'000,"C");
    
    setTestCase(1);
    
    cout << turn << "\n" << TestCase << "\n";
    if (turn == "first") step1::judge();
    else step2::judge();
}
