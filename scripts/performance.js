import lighthouse from 'lighthouse';
import {launch} from 'chrome-launcher';
import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
const url=process.argv[2]||'http://127.0.0.1:3000';
const browser=await launch({chromePath:chromium.executablePath(),chromeFlags:['--headless','--disable-gpu','--no-first-run'],logLevel:'silent'});
try{
 const result=await lighthouse(url,{port:browser.port,output:'json',logLevel:'error',onlyCategories:['performance','accessibility','best-practices','seo']});
 await mkdir('test-results',{recursive:true});await writeFile('test-results/lighthouse-mobile.json',result.report);
 console.log(JSON.stringify({url:result.lhr.finalDisplayedUrl,scores:Object.fromEntries(Object.entries(result.lhr.categories).map(([k,v])=>[k,Math.round(v.score*100)])),metrics:Object.fromEntries(['largest-contentful-paint','cumulative-layout-shift','total-blocking-time','first-contentful-paint'].map(k=>[k,result.lhr.audits[k].displayValue])),opportunities:Object.values(result.lhr.audits).filter(a=>a.score!==null&&a.score<1&&a.details?.type==='opportunity').map(a=>({id:a.id,title:a.title,savings:a.displayValue}))},null,2));
}finally{await browser.kill()}
