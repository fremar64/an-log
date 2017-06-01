var levels = {
  ERROR   : 0,
  WARNING : 1,
  INFO    : 2,
  DEBUG   : 3,
}

var stringTolevel = {
  error   : levels.ERROR,
  info    : levels.INFO,
  warning : levels.WARNING,
  debug   : levels.DEBUG
}

levels.fromString = function(str) {
  if (stringTolevel.hasOwnProperty(str)) return stringTolevel[str];
  throw new Error('Niveau de log inconnu : '+str);
}

module.exports = levels;
