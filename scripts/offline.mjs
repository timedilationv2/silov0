// Browsers restrict external module imports on file URLs. Use classic bundles there only.
import {build} from 'esbuild';
for(const [entry,out] of [['trial','trial'],['workspace/app','editor']]){
 await build({entryPoints:['scripts/'+entry+'.mjs'],bundle:true,format:'iife',minify:true,
 define:{'import.meta.url':'document.baseURI'},outfile:'assets/'+out+'.local.js'});
}
