// 前に配った結果のリンク（#r= #r2= #q= #play）は、写真と3問診断のページで開く
if (/^#(r2?=|q=|play$)/.test(location.hash)) location.replace("photo.html" + location.hash);
