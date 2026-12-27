import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

// Only publish the two runtime files. Port zero allows concurrent evaluations.
export async function serve(root, port=0) {
  const server=createServer(async (req,res)=>{
    const path=req.url.split('?')[0]
    const js=path==='/build/game.js'
    if(!js && path!=='/' && path!=='/index.html') return res.writeHead(404).end()
    try {
      const data=await readFile(resolve(root,js?'build/game.js':'index.html'))
      res.writeHead(200,{'Content-Type':(js?'text/javascript':'text/html')+'; charset=utf-8','Cache-Control':'no-store'}).end(data)
    } catch {res.writeHead(404).end('Run npm run build first')}
  })
  await new Promise((ok,bad)=>server.once('error',bad).listen(port,'127.0.0.1',ok))
  return {url:'http://127.0.0.1:'+server.address().port+'/',close(){server.close();server.closeAllConnections()}}
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const {url}=await serve(process.cwd(),Number(process.env.PORT??0))
  console.log('方格密码盘 '+url)
}
