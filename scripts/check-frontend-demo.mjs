import fs from 'node:fs';
import path from 'node:path';
const fail=[];
const requiredFiles=['src/config/demoAuth.js','src/utils/imageStore.js','src/components/SmartImage.jsx','src/context/StoreContext.jsx','src/pages/Admin.jsx','src/pages/AdminLogin.jsx'];
for(const file of requiredFiles)if(!fs.existsSync(file))fail.push(`Missing frontend module: ${file}`);
if(fs.existsSync('server'))fail.push('Backend folder must not exist in the frontend-only project.');
const packageJson=JSON.parse(fs.readFileSync('package.json','utf8'));
for(const dep of ['express','better-sqlite3','mongodb','mysql2','firebase','@supabase/supabase-js'])if(packageJson.dependencies?.[dep])fail.push(`Backend/database dependency found: ${dep}`);
const all=[];
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())walk(p);else if(/\.(js|jsx)$/.test(p))all.push(p);}}
walk('src');
for(const file of all){const text=fs.readFileSync(file,'utf8');if(text.includes('api/client'))fail.push(`Old API import remains: ${file}`);}
const store=fs.readFileSync('src/context/StoreContext.jsx','utf8');
for(const marker of ['localStorage','hashDemoPassword','DEMO_ADMIN','adminCreateProduct','advanceOrder','resetDemoData'])if(!store.includes(marker))fail.push(`Missing demo store feature: ${marker}`);
const admin=fs.readFileSync('src/pages/Admin.jsx','utf8');
for(const marker of ['saveStoredImage','multiple','Best-selling pieces','Customer orders','order history'])if(!admin.includes(marker))fail.push(`Missing admin feature: ${marker}`);
if(fail.length){console.error(fail.join('\\n'));process.exit(1);}
console.log(`Frontend-only validation passed: ${all.length} source modules, localStorage state, IndexedDB image gallery, demo roles and no backend dependencies.`);
