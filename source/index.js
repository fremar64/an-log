var levels = require('./lib/levels.js');

var _tick = _generateTick();
var _config = {};
var _loggers = {};
var _renderers = {};
var _suitableRenderers = [];

function _generateTick() {
  return (new Date()).getTime();
}

function _initialize() {
  _renderers.ansiRenderer = require('./renderers/ansiRenderer');
  _renderers.textRenderer = require('./renderers/textRenderer');
  _renderers.fileRenderer = require('./renderers/fileRenderer');
  _renderers.cordovaRenderer = require('./renderers/cordovaRenderer');
  _renderers.browserRenderer = require('./renderers/browserRenderer');
  _renderers.remoteRenderer = require('./renderers/remoteRenderer');

  if (typeof window !== 'undefined') {
    if (typeof console.table === 'undefined') {
      _suitableRenderers.cordovaRenderer = _renderers.cordovaRenderer;
    } else {
      _suitableRenderers.browserRenderer = _renderers.browserRenderer;
    }
  } else if (typeof process !== 'undefined') {
    var tty = require('tty');
    if (tty.isatty(1) || process.env.LOG_COLORS=="true") {
      _suitableRenderers.ansiRenderer = _renderers.ansiRenderer;
    }
    _suitableRenderers.textRenderer = _renderers.textRenderer;
    _suitableRenderers.fileRenderer = _renderers.fileRenderer;
  }
  if (typeof window !== 'undefined' && window.rlog) {
    _suitableRenderers.remoteRenderer = _renderers.remoteRenderer;
  }
}

function _log(config, level, args) {
  var newTick = _generateTick();
  var record = {
    timestamp : new Date(),
    delay     : newTick-_tick,
    level     : level,
    name      : config.name,
    args      : args
  }
  if (record.level===levels.INFO && args.length>0) {
    record.verb = args.shift();
  }
  _tick = newTick;
  config.renderers.forEach(function(renderer) {
    renderer(record);
  })
}

function config(data) {
  _config = data;
  // faut effacer les loggers déjà enregistrés pour qu'ils se régénèrent au prochain appel
  for (var loggerName in data) {
    if (_loggers[loggerName]) delete _loggers[loggerName]
  }
}

function _getConfig(name) {
  var k, config = { name: name };
  if (!_config.default) _config.default = {};
  if (!_config.default.logLevel) _config.default.logLevel = 'info';
  for(k in _config.default) config[k] = _config.default[k];

  if (_config[name]) {
    for(k in _config[name]) config[k] = _config[name][k];
  }
  if (config.logLevel) {
    config.logLevel = levels.fromString(config.logLevel);
  }
  if (config.renderer) {
    config.renderers = [ config.renderer ];
    delete config.renderer;
  }
  if (config.renderers) {
    config.renderers = config.renderers.map(function(record) {
      if (typeof record === 'string') {
        record = {name: record}
      }
      if (_suitableRenderers[record.name]) {
        return _suitableRenderers[record.name].build(record);
      }
    }).filter(function(i) { return !!i;});
  }
  if (!config.renderers || !config.renderers.length) {
    for (k in _suitableRenderers) {
      config.renderers = [_suitableRenderers[k].build({})];
      break;
    }
  }

  return config;
}

function _args(a) {
  return Array.prototype.slice.call(a, 0);
}

function builder(name) {
  if (_loggers[name]) return _loggers[name];

  var logger, config = _getConfig(name);

  var hasInfoLevel = config.logLevel >= levels.INFO;
  if (hasInfoLevel) {
    logger = function() {
      _log(config, levels.INFO, _args(arguments));
    }
  } else {
    logger = function() {};
  }
  logger.hasInfoLevel = hasInfoLevel;
  logger.info    = logger;

  logger.hasWarningLevel = config.logLevel >= levels.WARNING;
  if (logger.hasWarningLevel) {
    logger.warning =  function() {
      _log(config, levels.WARNING, _args(arguments));
    }
  } else {
    logger.warning = function() {};
  }

  logger.hasErrorLevel = config.logLevel >= levels.ERROR;
  if (logger.hasErrorLevel) {
    logger.error = function() {
      var args = _args(arguments);
      for(var i=0; i < args.length; i++) {
        if (args[0] && args[0].stack) args[0] = args[0].stack;
      }
      _log(config, levels.ERROR, args);
    }
  } else {
    logger.error = function() {}
  }

  logger.hasDebugLevel = config.logLevel >= levels.DEBUG;
  if (logger.hasDebugLevel) {
    logger.debug = function() {
      _log(config, levels.DEBUG, _args(arguments));
    }
  } else {
    logger.debug = function() {}
  }

  logger.builder = builder;

  _loggers[name] = logger;

  return logger;
}

builder.config         = config;

module.exports = builder;
_initialize();

