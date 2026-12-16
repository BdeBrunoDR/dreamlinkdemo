const http = require('http');
const fs = require('fs');
const path = require('path');
const root = __dirname;
const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json; charset=utf-8', '.wasm':'application/wasm', '.png':'image/png', '.ogg':'audio/ogg', '.m4a':'audio/mp4', '.rpgmvp':'application/octet-stream', '.rpgmvo':'application/octet-stream', '.rpgmvm':'application/octet-stream' };
http.createServer((req,res)=>{
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname); } catch { res.writeHead(400); return res.end('Bad URL'); }
  if (pathname === '/') pathname = '/attack-animation-test.html';
  const file = path.resolve(root, '.' + pathname);
  if (!file.startsWith(root + path.sep) && file !== root) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(file,(err,data)=>{
    if(err){res.writeHead(err.code==='ENOENT'?404:500);return res.end(err.code||'Error');}
    if(pathname.toLowerCase()==='/data/system.json'){
      const system=JSON.parse(data.toString('utf8'));
      const pad=400;
      system.advanced.screenWidth += pad*2;
      system.advanced.screenHeight += pad*2;
      system.advanced.uiAreaWidth=system.advanced.screenWidth;
      system.advanced.uiAreaHeight=system.advanced.screenHeight;
      data=Buffer.from(JSON.stringify(system));
    }
    if(pathname.toLowerCase()==='/js/rmmz_scenes.js'){
      const hook='\n;(()=>{const _resize=Scene_Boot.prototype.resizeScreen;Scene_Boot.prototype.resizeScreen=function(){_resize.call(this);const G=Graphics,pad=400;if(G._app&&G._app.renderer){G._app.renderer.resize(G.width,G.height);if(G._app.stage&&G._app.stage.position)G._app.stage.position.set(pad,pad);}if(!G.__testExpandedStage){const _set=G.setStage;G.setStage=function(stage){_set.call(this,stage);if(stage&&stage.position)stage.position.set(pad,pad);};G.__testExpandedStage=true;}};})();\n';
      data=Buffer.concat([data,Buffer.from(hook)]);
    }
    res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream'); res.setHeader('Access-Control-Allow-Origin','*'); res.end(data);
  });
}).listen(8765,'127.0.0.1',()=>console.log('Serving '+root+' at http://127.0.0.1:8765/'));
