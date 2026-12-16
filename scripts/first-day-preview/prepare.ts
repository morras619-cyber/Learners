import { build } from "esbuild";
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { readIdeaContent } from "@/learning/idea-content";

async function main() {
  const root = process.cwd();
  const content = readIdeaContent();
  const result = await build({
    absWorkingDir:root, entryPoints:["scripts/first-day-preview/entry.ts"],
    bundle:true, platform:"browser", format:"iife", target:"safari15",
    write:false, define:{FD_VALIDATED_CONTENT:JSON.stringify(content)},
    tsconfig:resolve(root,"tsconfig.json"),
  });
  const js=result.outputFiles[0].text;
  if (/<\/script/i.test(js)) throw new Error("Unsafe script terminator");
  const mascot=readFileSync(join(root,"mobile/assets/mascots/optimised/lion-neutral.webp")).toString("base64");
  const fontsRoot=join(root,"mobile/node_modules/@expo-google-fonts/nunito-sans");
  const findFont=(name:string)=>{
    const paths=readdirSync(fontsRoot,{recursive:true}) as string[];
    const path=paths.find(x=>x.endsWith(name));
    if(!path)throw new Error("Missing approved font "+name);
    return readFileSync(join(fontsRoot,path)).toString("base64");
  };
  const regular=findFont("NunitoSans_400Regular.ttf");
  const bold=findFont("NunitoSans_800ExtraBold.ttf");
  const css=readFileSync(join(root,"scripts/first-day-preview/style.css"),"utf8");
  const html='<!doctype html><html lang="af"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; font-src data:; connect-src \'none\'; object-src \'none\'; frame-src \'none\'; base-uri \'none\'; form-action \'none\'"><title>Wraggies first-day preview</title><style>@font-face{font-family:Nunito;src:url(data:font/ttf;base64,'+regular+');font-weight:400}@font-face{font-family:Nunito;src:url(data:font/ttf;base64,'+bold+');font-weight:800}'+css+'</style></head><body><img id="buddy-data" hidden alt="" src="data:image/webp;base64,'+mascot+'"><main id="root"></main><script>'+js+'</script></body></html>';
  writeFileSync(join(root,"mobile/firstDayPreviewPayload.json"),JSON.stringify({html}));
  console.log("Prepared offline first-day preview using validated content:",content.version,content.status);
}
main().catch(e=>{console.error(e);process.exitCode=1});
