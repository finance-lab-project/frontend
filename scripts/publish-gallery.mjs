import {mkdir,readFile,writeFile,cp} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';

const revision = execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
if (!/^[0-9a-f]{40}$/.test(revision)) throw new Error('Invalid source revision');
const index = await readFile('design/index.html','utf8');
await mkdir('public-gallery',{recursive:true});
await writeFile('public-gallery/index.html',index.replaceAll('FRONTEND_REV',revision));
await cp('dist-examples','public-gallery/preview',{recursive:true});
await cp('storybook-static','public-gallery/storybook',{recursive:true});
