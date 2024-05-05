deprecated

@todo s'inspirer de ce module js pour en construire un en ts (avec build commonjs) qui fasse

import log from 'xxx'

log(arg1, arg2) // idem console.log, ça utilise le channel par défaut
log.error(error) // idem console.error, coloré si on a un tty

const logTruc = log.get('truc', config) // récupère un logger sur le channel truc, avec une éventuelle config
// logTruc s'utilise comme le log par défaut

// chaque logger (par channel) a un logLevel par défaut, 
// qui est le logLevel général si y'en a eu un de précisé, et peut être modifié en cours de route.
