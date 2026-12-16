import { transform } from 'sucrase';
import fs from 'fs';
import path from 'path';
const walk = d => fs.readdirSync(d,{withFileTypes:true}).flatMap(e => e.isDirectory()? walk(path.join(d,e.name)) : [path.join(d,e.name)]);
for (const f of walk('src')) {
  if (!/\.tsx?$/.test(f)) continue;
  const isTsx = f.endsWith('.tsx');
  const out = transform(fs.readFileSync(f,'utf8'), { transforms: ['typescript'], jsxRuntime: 'preserve', disableESTransforms: true }).code;
  fs.writeFileSync(f.replace(/\.tsx?$/, isTsx ? '.jsx' : '.js'), out);
  fs.unlinkSync(f);
}
