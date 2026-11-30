#include "testlib.h"

int main(int argc, char** argv) {
    registerTestlibCmd(argc, argv);
    setTestCase(1);
    int maxk = ouf.readInt(0,30,"max k");
    quitf(_ok, "OK, and max k is %d", maxk);
    return 0;
}
