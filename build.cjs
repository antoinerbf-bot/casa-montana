const fs=require('node:fs'), path=require('node:path');
const out=path.join(__dirname,'dist');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
for(const name of fs.readdirSync(__dirname)){
 if(/\.(html|css|js|txt|xml)$/.test(name) && fs.statSync(path.join(__dirname,name)).isFile())fs.copyFileSync(path.join(__dirname,name),path.join(out,name));
}
for(const name of ['assets','en','ga'])fs.cpSync(path.join(__dirname,name),path.join(out,name),{recursive:true});
console.log('Static Casa Montana V11 ready.');
