import {mkdir} from "node:fs/promises";
import sharp from "sharp";
await mkdir("public/velora",{recursive:true});
await sharp("assets/velora-campaign.png").resize({width:1648,withoutEnlargement:true}).webp({quality:87}).toFile("public/velora/campaign.webp");
const input="assets/velora-products.png";const m=await sharp(input).metadata();
const ids=["nocturne","aurel","iris","cedar","neroli","santal"];
if(!m.width||!m.height)throw Error("Invalid product photography");
await Promise.all(ids.map(async(id,i)=>{const left=Math.round(i%3*m.width/3),right=Math.round((i%3+1)*m.width/3),top=Math.round(Math.floor(i/3)*m.height/2),bottom=Math.round((Math.floor(i/3)+1)*m.height/2);await sharp(input).extract({left,top,width:right-left,height:bottom-top}).webp({quality:90}).toFile("public/velora/"+id+".webp");}));
