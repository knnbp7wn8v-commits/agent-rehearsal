const fs=require('node:fs')
const {AMPLIFY_BACKEND_URL:url,AMPLIFY_BACKEND_PUBLISHABLE_KEY:publishableKey}=process.env
if(!url||!publishableKey)throw Error('Missing Amplify backend configuration')
const endpoint=new URL(url)
if(endpoint.protocol!=='https:'||endpoint.href!==endpoint.origin+'/')throw Error('Invalid backend origin')
const inviteMail=endpoint.origin==='https://agent-rehearsal.backend.amplify.app' &&
 process.env.AR_INVITE_MAIL!=='disabled'
const config=JSON.stringify({endpoint:endpoint.origin,publishableKey,inviteMail}).replaceAll('<','\\u003c')
const marker="const workspaceConfig={endpoint:'',publishableKey:''}"
fs.mkdirSync('dist',{recursive:true})
for(const file of ['index.html','index-hu.html','enterprise.html','enterprise-hu.html']){
 let html=fs.readFileSync('public/'+file,'utf8')
 if(file.startsWith('enterprise')){
  if(html.split(marker).length!==2)throw Error('Missing configuration slot')
  html=html.replace(marker,()=> 'const workspaceConfig='+config)
 }
 fs.writeFileSync('dist/'+file,html)
}
fs.copyFileSync('public/workspace.js','dist/workspace.js')
fs.copyFileSync('public/guide.js','dist/guide.js')
