from pathlib import Path
from PIL import Image, ImageOps
from urllib.request import Request,urlopen
from io import BytesIO
import json

# One-time import of the approved public website photographs; never at runtime.
base="https://static.wixstatic.com/media/"
sources={
 "woodland":("9df129_f75ba9bd8b0c4912a56ba86336124a33~mv2.jpg",1600,77),
 "consultation":("9df129_2c0f16c9196b4758ae81172ece8199a6~mv2.jpg",1100,80),
 "adult-assessment":("1e4c48_a9c89c4ca40149bda7b52846b60470a5~mv2.jpg",1100,80),
 "child-assessment":("1e4c48_9664c65ab8164b88af06e5d6bd150ab1~mv2.jpg",1100,80),
 "farnham-clinic":("9df129_89da401792f2406193c2bd6d42908174~mv2.jpg",1100,81),
 "pda":("9df129_5f815130a5a54154a6d84b03f59a7582~mv2.png",1000,82),
 "speech-therapy-logo":("1e4c48_a7551843cc234d0f9cf207effe2b11f9~mv2.png/v1/crop/x_346,y_1330,w_4122,h_2314/fill/w_432,h_242,al_c,q_90/1e4c48_a7551843cc234d0f9cf207effe2b11f9~mv2.png",432,95),
 "clinic-logo":("1e4c48_6e4874f00b294c42add7876f8644f89b~mv2.png/v1/fill/w_500,h_500,al_c/1e4c48_6e4874f00b294c42add7876f8644f89b~mv2.png",500,95),
}
site=Path("images/site");site.mkdir(parents=True,exist_ok=True)
report={}
def save(im,p,width,quality):
 im=im.copy()
 im.thumbnail((width,10000),Image.Resampling.LANCZOS)
 im=im.convert("RGBA" if "A" in im.getbands() else "RGB")
 im.save(p,"WEBP",quality=quality,method=6)
 return {"width":im.width,"height":im.height,"bytes":p.stat().st_size}
for name,(source,width,q) in sources.items():
 with urlopen(Request(base+source,headers={"User-Agent":"Mozilla/5.0"}),timeout=45) as r:
  data=r.read(25_000_001)
 if len(data)>25_000_000:raise ValueError("Unexpected image size")
 im=ImageOps.exif_transpose(Image.open(BytesIO(data)))
 im.load()
 report[name]={"original_bytes":len(data),"full":save(im,site/(name+".webp"),width,q)}
 if name not in ("clinic-logo","speech-therapy-logo"):
  report[name]["mobile"]=save(im,site/(name+"-mobile.webp"),768 if name=="woodland" else 600,q)
names=["lisa-mayatt","dr-gopal-venkat","dr-joseph-chukwu","dr-aimee-hayter","dr-daniela-di-basilio","nordette-small","karen-cooper","beccy-muggeridge","deepika-sharma","jess-wilson","sarah-grieve"]
for name in names:
 p=Path("images/clinicians")/(name+".webp")
 with Image.open(p) as im:
  assert im.size==(600,750),(name,im.size)
  report[name]={"original_bytes":p.stat().st_size}
  for w in (320,480):
   report[name][str(w)]=save(im,p.with_name(name+"-"+str(w)+".webp"),w,82)
Path("scripts/local-image-report.json").write_text(json.dumps(report,indent=2)+"\n")
print(json.dumps(report,indent=2))
