import {readFile} from 'node:fs/promises';

export async function compareBaseline(page, actual, name) {
  const expected = await readFile(new URL('./visual/' + name + '.png', import.meta.url));
  return page.evaluate(async ({actual,expected}) => {
    async function pixels(encoded) {
      const img = new Image();
      img.src = 'data:image/png;base64,' + encoded;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(img,0,0);
      return ctx.getImageData(0,0,canvas.width,canvas.height);
    }
    const [a,b] = await Promise.all([pixels(actual),pixels(expected)]);
    if (a.width !== b.width || a.height !== b.height) return {pass:false,reason:'dimensions',actual:[a.width,a.height],expected:[b.width,b.height]};
    // Allow small antialiasing differences. A concentrated local change also fails
    // when the rest of a large desktop capture is identical.
    let changed = 0, worstTile = 0;
    for (let top = 0; top < a.height; top += 64) {
      for (let left = 0; left < a.width; left += 64) {
        const bottom = Math.min(a.height,top+64),right = Math.min(a.width,left+64);
        let tileChanges = 0;
        for (let y=top; y<bottom; y++) for (let x=left; x<right; x++) {
          const i=(y*a.width+x)*4;
          if (Math.max(...[0,1,2].map(c=>Math.abs(a.data[i+c]-b.data[i+c])))>32) tileChanges++;
        }
        changed += tileChanges;
        worstTile = Math.max(worstTile,tileChanges/((right-left)*(bottom-top)));
      }
    }
    const fraction = changed/(a.width*a.height);
    return {pass:fraction<=.0025 && worstTile<=.06,fraction,worstTile};
  },{actual:actual.toString('base64'),expected:expected.toString('base64')});
}
