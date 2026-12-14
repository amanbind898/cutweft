import {mkdir,writeFile,readFile,readdir} from "node:fs/promises";
import { createServer } from "node:http";
import { context } from "esbuild";
import { basename } from "node:path";

const port = Number(process.env.EDITOR_PORT || 4173);
const bundler = await context({
  entryPoints: ["src/editor/main.tsx"],
  bundle: true,
  write: false,
  outdir: "out/editor",
  format: "esm",
  splitting: true,
  minify: true,
  target: "es2022",
  jsx: "automatic",
  loader: { ".woff2": "file" },
  define: { "process.env.NODE_ENV": '"production"' },
});
async function bundle() {
  const result = await bundler.rebuild();
  const files = new Map(result.outputFiles.map((file) => ["/" + basename(file.path), file.contents]));
  files.set(
    "/",
    Buffer.from(
      `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cutweft · Video editor</title><link rel="stylesheet" href="./main.css"><body style="margin:0;background:#101013"><div id="root"></div><script type="module" src="./main.js"></script></body></html>`,
    ),
  );
  return files;
}
let files = await bundle();
if (process.argv.includes("--build")) {
 const dir="out/pages";
 await mkdir(dir,{recursive:true});
 for (const [key,content] of files) await writeFile(dir+"/"+(key==="/"?"index.html":basename(key)),content);
 const notices=[await readFile("LICENSE","utf8"),"Mediabunny and its encoders are available in source form at https://github.com/Vanilagy/mediabunny/tree/v1.61.3 (MPL 2.0)."];
 for(const pkg of ["react","react-dom","scheduler","lucide-react","@fontsource-variable/inter","remotion","@remotion/media","@remotion/player","@remotion/web-renderer","mediabunny","@mediabunny/aac-encoder","@mediabunny/mp3-encoder","@mediabunny/flac-encoder","zod"]){
   const root="node_modules/"+pkg;
   const name=(await readdir(root)).find(f=>/^license(\.(txt|md))?$/i.test(f));
   if(name)notices.push(pkg+"\n"+await readFile(root+"/"+name,"utf8"));
 }
 await writeFile(dir+"/licenses.txt",notices.join("\n\n"));
 await writeFile(dir+"/.nojekyll","");
 await bundler.dispose();
 console.log("Built static editor in out/pages");
} else {
createServer(async (req, res) => {
  const path = req.url.split("?")[0];
  if (path === "/" && process.env.EDITOR_WATCH === "1") {
    try {
      files = await bundle();
    } catch {
      res.writeHead(500).end("Editor build failed");
      return;
    }
  }
  if (!files.has(path)) {
    res.writeHead(404).end();
    return;
  }
  const mime =
    path === "/"
      ? "text/html"
      : path.endsWith(".css")
        ? "text/css"
        : path.endsWith(".woff2")
          ? "font/woff2"
          : "text/javascript";
  res
    .writeHead(200, {
      "Content-Type": mime,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    })
    .end(files.get(path));
}).listen(port, "127.0.0.1", () => console.log("Editor ready at http://127.0.0.1:" + port));

}
