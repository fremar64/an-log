var fs = require('fs');
var levels = require('./levels.js');
var formatDate = require('an-format-date');

function fileRenderer(config, record) {
  var args = record.args.slice(0);
  for(var i=0, len=args.length; i < len; i++) {
    if (typeof args[i] === 'string') {
      args[i] = args[i].replace(/\x1b\[[^m]+m/g, '');
      args[i] = args[i].replace(/\x1b/g, '');
    }
  }
  if (record.level==levels.INFO && record.verb) {
    args.unshift(record.verb);
  }
  args.unshift('<'+record.name+'>');
  args.unshift(formatDate(record.timestamp, '%d/%M %H:%m:%s'));
  config.logFile.write(args.join(' ')+'\n');
}
module.exports = {
  name: 'fileRenderer',
  build: function(config) {
    if (!config || !config.target) return function () {}
    return (function(config) {
      config.logFile = fs.createWriteStream(config.target, {flags : 'a'});
      return function(record) {
        fileRenderer(config, record);
      }
    })(config);
  }
}
