#!/bin/bash
# pg.sh codigo.js [saida.jpg] [segundos] [pasta]
D=${4:-/tmp/pg}; rm -f $D/ok; python3 -c "import json,sys;json.dump({'js':open(sys.argv[1]).read(),'saida':sys.argv[2]},open('$D/x','w'))" "$1" "${2:-}" && mv $D/x $D/p.json; for i in $(seq 1 $((${3:-120}*5))); do [ -f $D/ok ] && break; sleep .2; done; head -c 1500 $D/r.json; echo; tail -n +1 $D/log | sort | uniq -c | head -12 | cut -c1-900; : > $D/log
