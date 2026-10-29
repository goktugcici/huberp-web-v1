const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('huberpDesktop', {
  version: '1.0.0'
});
